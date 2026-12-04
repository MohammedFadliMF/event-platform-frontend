import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ReservationService } from '../../../../core/services/reservation.service';
import { ReservationDTO } from '../../../../models/reservation.model';

@Component({
  selector: 'app-reservation-list',
  templateUrl: './reservation-list.component.html',
  styleUrls: ['./reservation-list.component.css']
})
export class ReservationListComponent implements OnInit {
  reservations: ReservationDTO[] = [];
  filteredReservations: ReservationDTO[] = [];
  loading = true;
  filterEventId: string | null = null;

  constructor(
    private reservationService: ReservationService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.filterEventId = params['eventId'] || null;
      this.loadReservations();
    });
  }

  loadReservations(): void {
    this.loading = true;
    this.reservationService.getMyReservations().subscribe({
      next: (data) => {
        this.reservations = data;
        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading reservations', err);
        this.loading = false;
      }
    });
  }

  applyFilters(): void {
    if (this.filterEventId) {
      this.filteredReservations = this.reservations.filter(
        r => String(r.eventId) === String(this.filterEventId)
      );
    } else {
      this.filteredReservations = [...this.reservations];
    }
  }

  viewReservation(id: string): void {
    this.router.navigate(['/reservations', id]);
  }

  cancelReservation(reservation: ReservationDTO): void {
    if (confirm('Are you sure you want to cancel this reservation?')) {
      this.reservationService.cancel(reservation.id).subscribe({
        next: () => {
          alert('Reservation cancelled successfully');
          this.loadReservations();
        },
        error: (err) => {
          alert('Failed to cancel reservation');
          console.error('Error cancelling reservation:', err);
        }
      });
    }
  }

  getStatusClass(status: string): string {
    const classes: any = {
      'CONFIRMED': 'badge-success',
      'PENDING': 'badge-warning',
      'CANCELLED': 'badge-danger'
    };
    return classes[status] || 'badge-info';
  }
}
