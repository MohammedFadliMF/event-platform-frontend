import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';

interface MenuItem {
  label: string;
  icon: string;
  route: string;
  roles?: string[];
}

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css'],
})
export class SidebarComponent implements OnInit {
  menuItems: MenuItem[] = [
    { label: 'Dashboard', icon: 'dashboard', route: '/dashboard' },
    { label: 'Events', icon: 'event', route: '/events' },
    {
      label: 'My Events',
      icon: 'event_available',
      route: '/events/my-events',
      roles: ['ORGANIZER'],
    },
    {
      label: 'Categories',
      icon: 'category',
      route: '/categories',
      roles: ['ADMIN'],
    },
    { label: 'Reservations', icon: 'receipt_long', route: '/reservations' },
    { label: 'Payments', icon: 'payment', route: '/payments' },
    {
      label: 'QR Scanner',
      icon: 'qr_code_scanner',
      route: '/qr-scanner',
      roles: ['ADMIN', 'ORGANIZER'],
    },
    { label: 'Statistics', icon: 'analytics', route: '/statistics' },
    { label: 'Settings', icon: 'settings', route: '/settings' },
  ];

  filteredMenuItems: MenuItem[] = [];

  constructor(public authService: AuthService) {}

  ngOnInit(): void {
    this.filterMenuByRole();
  }

  filterMenuByRole(): void {
    const userRoles = this.authService.getUserRoles();
    this.filteredMenuItems = this.menuItems.filter((item) => {
      if (!item.roles || item.roles.length === 0) {
        return true;
      }
      return item.roles.some((role) => userRoles.includes(role));
    });
  }
}
