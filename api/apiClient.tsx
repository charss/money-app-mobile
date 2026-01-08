import * as SecureStore from "expo-secure-store";

import { SIMULATE_OFFLINE } from "@/components/SyncListener";
import { keycloakConfig } from "@/config/keycloak";
import { useAuthStore } from "@/helper/store/useAuthStore";
import NetInfo from "@react-native-community/netinfo";
import axios from "axios";
import { ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY } from "@/constants/storageKeys";

export type ApiResponse<T> =
  | { ok: true; data: T }
  | { ok: false; status?: number; error: string };

const BASE_URL: string = "http://localhost:8081";
let isRefreshing = false;
let refreshPromise: Promise<void> | null = null;

function timeoutFetch(input: RequestInfo, init: RequestInit = {}, ms = 7000) {
  return new Promise<Response>((resolve, reject) => {
    const id = setTimeout(() => reject(new Error("timeout")), ms);
    fetch(input, init)
      .then((res) => {
        clearTimeout(id);
        resolve(res);
      })
      .catch((err) => {
        // TODO: Handle error when app is unreachable
        clearTimeout(id);
        reject(err);
      });
  });
}

export async function canReachServer(): Promise<boolean> {
  // Simulate offline mode for testing
  if (SIMULATE_OFFLINE) return false;

  // Check device network connectivity first
  const state = await NetInfo.fetch();
  if (!state.isConnected || state.isInternetReachable === false) {
    return false;
  }

  try {
    const res = await timeoutFetch(
      `${BASE_URL}/actuator/health`,
      { method: "HEAD" },
      3000
    );
    return res.ok;
  } catch {
    return false;
  }
}

export async function refreshToken(): Promise<void> {
  console.info("ACCESS TOKEN EXPIRED. REFRESHING TOKEN");

  if (isRefreshing && refreshPromise) {
    return refreshPromise;
  }

  isRefreshing = true;

  refreshPromise = (async () => {
    const refreshToken = await SecureStore.getItemAsync("refreshToken");
    if (!refreshToken) {
      throw new Error("No refresh token");
    }

    const params = new URLSearchParams();
    params.append("grant_type", "refresh_token");
    params.append("client_id", keycloakConfig.clientId);
    params.append("refresh_token", refreshToken);

    try {
      const res = await axios.post(
        keycloakConfig.serviceConfiguration.tokenEndpoint,
        params.toString(),
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          validateStatus: () => true,
        }
      );

      const { access_token, refresh_token, expires_in, refresh_expires_in } =
        res.data;

      // Store the new tokens
      await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, access_token);
      await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refresh_token);
    } catch (error: any) {
      if (error.response?.data) {
        const { error: err, error_description } = error.response.data;
        throw new Error(`Refresh token failed: ${err} - ${error_description}`);
      } else {
        throw new Error(`Network or Axios error: ${error.message}`);
      }
    }
  })();

  try {
    await refreshPromise;
  } finally {
    isRefreshing = false;
    refreshPromise = null;
  }
}

async function handleSessionExpired() {
  await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
  await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  useAuthStore.setState({ user: null });
}

export async function api<T>(
  path: string,
  init: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    const makeRequest = async () => {
      const token: string | null = await SecureStore.getItemAsync(
        ACCESS_TOKEN_KEY
      );

      return await timeoutFetch(
        `${BASE_URL}${path}`,
        {
          headers: {
            "Content-Type": "application/json",
            ...(init.headers || {}),
            Authorization: `Bearer ${token}`,
          },
          ...init,
        },
        10000
      );
    };

    let res = await makeRequest();

    if (res.status === 401) {
      try {
        await refreshToken();
        res = await makeRequest();
      } catch {
        await handleSessionExpired();
        return { ok: false, status: 401, error: "Session expired" };
      }
    }

    const text = await res.text();
    const data = text ? JSON.parse(text) : null;

    if (res.ok) {
      return { ok: true, data: data as T };
    } else {
      return { ok: false, status: res.status, error: JSON.stringify(data) };
    }
  } catch (err: any) {
    console.error(err);
    return { ok: false, error: err.message || "Network Error" };
  }
}
