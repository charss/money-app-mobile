import * as SecureStore from "expo-secure-store";

import NetInfo from "@react-native-community/netinfo";
import { SIMULATE_OFFLINE } from "@/components/SyncListener";

export type ApiResponse<T> =
  | { ok: true; data: T }
  | { ok: false; status?: number; error: string };

const BASE_URL: string = "http://localhost:8081";

function timeoutFetch(input: RequestInfo, init: RequestInit = {}, ms = 7000) {
  return new Promise<Response>((resolve, reject) => {
    const id = setTimeout(() => reject(new Error("timeout")), ms);
    fetch(input, init)
      .then((res) => {
        clearTimeout(id);
        resolve(res);
      })
      .catch((err) => {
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

export async function api<T>(
  path: string,
  init: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    const token: string | null = await SecureStore.getItemAsync("accessToken");
    const res = await timeoutFetch(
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
