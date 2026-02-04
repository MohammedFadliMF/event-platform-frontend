import { KeycloakService } from 'keycloak-angular';

export function initializeKeycloak(keycloak: KeycloakService) {
  return () =>
    keycloak.init({
      config: {
        url: 'http://localhost:8080',
        realm: 'event-platform-realm',
        clientId: 'event-angular-frontend',
      },
      initOptions: {
        onLoad: 'check-sso',
        silentCheckSsoRedirectUri:
          window.location.origin + '/assets/silent-check-sso.html',
        // checkLoginIframe: true,
        // pkceMethod: 'S256',
      },
      // enableBearerInterceptor: true,
      // bearerPrefix: 'Bearer',
      // bearerExcludedUrls: ['/assets'],
    });
}
