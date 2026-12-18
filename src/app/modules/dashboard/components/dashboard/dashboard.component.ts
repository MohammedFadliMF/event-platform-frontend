import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../../core/services/auth.service';
import { PaymentDTO } from '../../../../models/payment.model';
import { EventDTO } from '../../../../models/event.model';
import { ReservationDTO } from '../../../../models/reservation.model';
import { EventService } from '../../../../core/services/event.service';
import { ReservationService } from '../../../../core/services/reservation.service';
import { PaymentService } from '../../../../core/services/payment.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent implements OnInit {
  loading = true;
  totalEvents = 0;
  ticketsSold = 0;
  totalRevenue = 0;
  activeReservations = 0;

  recentEvents: EventDTO[] = [];
  recentReservations: ReservationDTO[] = [];
  recentPayments: PaymentDTO[] = [];

  constructor(
    public authService: AuthService,
    private eventService: EventService,
    private reservationService: ReservationService,
    private paymentService: PaymentService,
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.loading = true;

    this.eventService.getAll().subscribe({
      next: (events) => {
        this.totalEvents = events.length;
        this.recentEvents = events.slice(0, 5);
      },
      error: (error) => console.error('Error loading events', error),
    });

    this.reservationService.getMyReservations().subscribe({
      next: (reservations) => {
        this.ticketsSold = reservations.reduce(
          (sum, r) => sum + r.tickets.length,
          0,
        );
        this.activeReservations = reservations.filter(
          (r) => r.status === 'CONFIRMED',
        ).length;
        this.recentReservations = reservations.slice(0, 5);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading reservations', error);
        this.loading = false;
      },
    });

    if (this.authService.isAdmin()) {
      this.paymentService.getAll(0, 100).subscribe({
        next: (page) => {
          const payments = page.content ?? [];
          this.totalRevenue = payments
            .filter((p) => p.status === 'COMPLETED')
            .reduce((sum, p) => sum + p.amount, 0);
          this.recentPayments = payments.slice(0, 5);
        },
        error: (error) => console.error('Error loading payments', error),
      });
    }
  }
}
