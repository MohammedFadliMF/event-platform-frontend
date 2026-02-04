import { Injectable } from '@angular/core';
import { KeycloakService } from 'keycloak-angular';
import { KeycloakProfile } from 'keycloak-js';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  constructor(private keycloakService: KeycloakService) {}

  public getLoggedUser(): Promise<KeycloakProfile> {
    return this.keycloakService.loadUserProfile();
  }

  public isLoggedIn(): boolean {
    return this.keycloakService.isLoggedIn();
  }

  public getUserRoles(): string[] {
    return this.keycloakService.getUserRoles();
  }

  public hasRole(role: string): boolean {
    return this.keycloakService.isUserInRole(role);
  }

  public isAdmin(): boolean {
    return this.hasRole('ADMIN');
  }

  public isOrganizer(): boolean {
    return this.hasRole('ORGANIZER');
  }

  public isUser(): boolean {
    return this.hasRole('USER');
  }

  public login(): void {
    this.keycloakService.login();
  }

  public logout(): void {
    this.keycloakService.logout(window.location.origin);
  }

  public getToken(): Promise<string> {
    return this.keycloakService.getToken();
  }

  public getUserId(): string {
    const tokenParsed = this.keycloakService.getKeycloakInstance().tokenParsed;
    return tokenParsed?.sub || '';
  }
}
