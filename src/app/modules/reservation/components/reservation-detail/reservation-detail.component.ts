import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ReservationService } from '../../../../core/services/reservation.service';
import { PaymentService } from '../../../../core/services/payment.service';
import { ReservationDTO } from '../../../../models/reservation.model';
import { PaymentDTO } from '../../../../models/payment.model';

@Component({
  selector: 'app-reservation-detail',
  templateUrl: './reservation-detail.component.html',
  styleUrls: ['./reservation-detail.component.css']
})
export class ReservationDetailComponent implements OnInit {
  reservation: ReservationDTO | null = null;
  payment: PaymentDTO | null = null;
  loading = true;
  loadingPayment = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private reservationService: ReservationService,
    private paymentService: PaymentService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadReservation(id);
    }
  }

  loadReservation(id: string): void {
    this.loading = true;
    this.reservationService.getById(id).subscribe({
      next: (data) => {
        this.reservation = data;
        this.loading = false;
        this.loadPayment(id);
      },
      error: (err) => {
        console.error('Error loading reservation', err);
        this.loading = false;
      }
    });
  }

  loadPayment(reservationId: string): void {
    this.loadingPayment = true;
    this.paymentService.getByReservation(reservationId).subscribe({
      next: (data) => {
        this.payment = data;
        this.loadingPayment = false;
      },
      error: (err) => {
        console.log('No payment found for this reservation');
        this.loadingPayment = false;
      }
    });
  }

  processPayment(): void {
    if (this.reservation) {
      this.router.navigate(['/payments/process'], {
        queryParams: { reservationId: this.reservation.id }
      });
    }
  }

  cancelReservation(): void {
    if (this.reservation && confirm('Are you sure you want to cancel this reservation?')) {
      this.reservationService.cancel(this.reservation.id).subscribe({
        next: () => {
          alert('Reservation cancelled successfully');
          this.router.navigate(['/reservations']);
        },
        error: (err) => {
          alert('Failed to cancel reservation');
          console.error('Error:', err);
        }
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/reservations']);
  }

  getStatusClass(status: string): string {
    const classes: any = {
      'CONFIRMED': 'badge-success',
      'PENDING': 'badge-warning',
      'CANCELLED': 'badge-danger'
    };
    return classes[status] || 'badge-info';
  }

  getTicketStatusClass(status: string): string {
    const classes: any = {
      'AVAILABLE': 'badge-success',
      'RESERVED': 'badge-warning',
      'USED': 'badge-info'
    };
    return classes[status] || 'badge-info';
  }
}
