export const keycloakConfig = {
  clientId: "testclient",
  redirectUrl: "moneyapp://oauthredirect",
  issuer: "http://localhost:8082/realms/money-app",
  scopes: ["openid", "profile", "email", "offline_access"],
  additionalParameters: {},
  serviceConfiguration: {
    authorizationEndpoint:
      "http://localhost:8082/realms/money-app/protocol/openid-connect/auth",
    tokenEndpoint:
      "http://localhost:8082/realms/money-app/protocol/openid-connect/token",
    revocationEndpoint:
      "http://localhost:8082/realms/money-app/protocol/openid-connect/logout",
  },
};
 