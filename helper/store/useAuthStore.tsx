import { refreshToken } from "@/api/apiClient";
import { keycloakConfig } from "@/config/keycloak";
import { ACCESS_TOKEN_KEY, LAST_SYNC_KEY, REFRESH_TOKEN_KEY } from "@/constants/storageKeys";
import * as schema from "@/db/schema";
import { SyncManager } from "@/services/online/SyncManagerClass";
import { fromUnixTime, isBefore } from "date-fns";
// import { fetchUserData } from "@/services/online/SyncService";
import { ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";
import * as AuthSession from "expo-auth-session";
import * as SecureStore from "expo-secure-store";
import { jwtDecode } from "jwt-decode";
import { create } from "zustand";

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface KeycloakIdToken {
  sub: string;
  name?: string;
  preferred_username?: string;
  email?: string;
  email_verified?: boolean;
  [key: string]: any; // other claims you might need
}

interface AuthState {
  user: User | null;
  loading: boolean;
  login: (db: ExpoSQLiteDatabase<typeof schema>) => Promise<void>;
  logout: (db: ExpoSQLiteDatabase<typeof schema>) => Promise<void>;
  initializeAuth: () => Promise<void>;
  accessToken: string | null;
  refreshToken: string | null;
  lastSyncAt: string | null;
}

const isTokenExpired = (token: string) => {
  console.log("CHECKING EXPIRED")
  const payload: any = jwtDecode(token);
  const exp = payload.exp;
  if (!exp) return true;

  const expiryDate = fromUnixTime(exp);
  const now = new Date();

  console.log({ expiryDate, now });
  return isBefore(expiryDate, now);
};

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  loading: true,
  accessToken: null,
  refreshToken: null,
  lastSyncAt: null,

  initializeAuth: async () => {
    set({ loading: true });
    const storedAccessToken = await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
    const storedRefreshToken = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
    const storedLastSyncAt = await SecureStore.getItemAsync(LAST_SYNC_KEY);

    if (!storedAccessToken || !storedRefreshToken) {
      set({ loading: false, user: null });
      return;
    }

    const tokenPayload: KeycloakIdToken = jwtDecode(storedAccessToken);
    const user: User = {
      id: tokenPayload.sub,
      email: tokenPayload.email ?? "",
      name: tokenPayload.name ?? tokenPayload.preferred_username ?? "",
    };

    set({
      user,
      accessToken: storedAccessToken,
      refreshToken: storedRefreshToken,
    });

    const expired = isTokenExpired(storedAccessToken);

    if (expired) {
      if (await SyncManager.isOnline()) {
        try {
          await refreshToken();
        } catch {
          await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
          await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
          set({ user: null, accessToken: null, refreshToken: null });
        }
      } else {
        console.info("Offline + expired token -> allowing cached access");
      }
    }

    set({ loading: false });
  },
  login: async (db) => {
    const discovery = await AuthSession.fetchDiscoveryAsync(
      keycloakConfig.issuer
    );

    const authRequestConfig = {
      clientId: keycloakConfig.clientId,
      redirectUri: keycloakConfig.redirectUrl,
      scope: keycloakConfig.scopes,
      responseType: AuthSession.ResponseType.Code,
      usePKCE: true,
    };

    const authRequest = new AuthSession.AuthRequest(authRequestConfig);

    const authResponse = await authRequest.promptAsync(discovery);

    if (authResponse.type === "success") {
      const { code } = authResponse.params;

      if (!authRequest.codeVerifier) {
        throw new Error("PKCE code verifier is missing after prompt.");
      }

      const tokenResult = await AuthSession.exchangeCodeAsync(
        {
          code,
          clientId: keycloakConfig.clientId,
          redirectUri: keycloakConfig.redirectUrl,
          extraParams: {
            code_verifier: authRequest.codeVerifier,
          },
        },
        discovery
      );

      const { accessToken, refreshToken } = tokenResult;

      const tokenPayload: KeycloakIdToken = jwtDecode(accessToken);
      const user: User = {
        id: tokenPayload.sub,
        email: tokenPayload.email ?? "",
        name: tokenPayload.name ?? tokenPayload.preferred_username ?? "",
      };

      await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken!);
      await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken!);

      // await fetchUserData(db);
      let lastSyncAt = new Date().toISOString();
      await SecureStore.setItemAsync(LAST_SYNC_KEY, lastSyncAt);

      set({
        user: user,
        accessToken: accessToken,
        refreshToken: refreshToken,
        lastSyncAt: lastSyncAt,
      });
    }
  },
  logout: async (db) => {
    const { refreshToken } = get();

    if (!refreshToken) {
      return;
    }

    try {
      const revokeUrl = `${keycloakConfig.issuer}/protocol/openid-connect/revoke`;
      await fetch(revokeUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: `client_id=${keycloakConfig.clientId}&token=${refreshToken}&token_type_hint=refresh_token`,
      });
    } catch (e) {
      console.warn(
        "Server-side token revocation failed (might be network issue or token already invalid). Proceeding with local logout."
      );
    }
    await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
    await SecureStore.deleteItemAsync(LAST_SYNC_KEY);

    // await db.delete(schema.accounts).execute();
    // await db.delete(schema.categories).execute();
    // await db.delete(schema.transactions).execute();
    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      loading: false,
      lastSyncAt: null,
    });
  },
}));
