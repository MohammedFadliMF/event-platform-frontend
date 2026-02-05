import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';
import { KeycloakProfile } from 'keycloak-js';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css'],
})
export class HeaderComponent implements OnInit {
  userProfile: KeycloakProfile | null = null;
  searchQuery: string = '';

  constructor(
    public authService: AuthService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    if (this.authService.isLoggedIn()) {
      this.authService.getLoggedUser().then((profile) => {
        this.userProfile = profile;
      });
    }
  }

  onSearch(): void {
    if (this.searchQuery.trim()) {
      this.router.navigate(['/events'], {
        queryParams: { search: this.searchQuery },
      });
    }
  }

  logout(): void {
    this.authService.logout();
  }

  login(): void {
    this.authService.login();
  }
}
