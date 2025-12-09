import { create } from "zustand";
import { authorize } from "react-native-app-auth";
import * as SecureStore from "expo-secure-store";
import * as AuthSession from "expo-auth-session";
import * as WebBrowser from "expo-web-browser";
import { keycloakConfig } from "@/config/keycloak";
import { jwtDecode } from "jwt-decode";
import { RefreshControl } from "react-native";
import { generatePKCE } from "../authUtil";
import { accessSync } from "fs";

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
  login: () => Promise<void>;
  logout: () => Promise<void>;
  initializeAuth: () => Promise<void>;
  accessToken: string | null;
  refreshToken: string | null;
}

const accessTokenKey = "accessToken";
const refreshTokenKey = "refreshToken";

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  loading: true,
  accessToken: null,
  refreshToken: null,

  initializeAuth: async () => {
    set({ loading: true });
    const storedAccessToken = await SecureStore.getItemAsync(accessTokenKey);
    const storedRefreshToken = await SecureStore.getItemAsync(refreshTokenKey);

    if (storedAccessToken && storedRefreshToken) {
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
    }
    set({ loading: false });
  },
  login: async () => {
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

      await SecureStore.setItemAsync(accessToken, accessToken!);
      await SecureStore.setItemAsync(refreshTokenKey, refreshToken!);

      set({
        user: user,
        accessToken: accessToken,
        refreshToken: refreshToken,
      });
    }
  },
  logout: async () => {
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
    await SecureStore.deleteItemAsync(accessTokenKey);
    await SecureStore.deleteItemAsync(refreshTokenKey);
    set({ user: null, accessToken: null, refreshToken: null, loading: false });
  },
}));
