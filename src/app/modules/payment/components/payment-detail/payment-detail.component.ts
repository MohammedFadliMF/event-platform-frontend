import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PaymentService } from '../../../../core/services/payment.service';
import { ReservationService } from '../../../../core/services/reservation.service';
import { AuthService } from '../../../../core/services/auth.service';
import { PaymentDTO } from '../../../../models/payment.model';
import { ReservationDTO } from '../../../../models/reservation.model';

@Component({
  selector: 'app-payment-detail',
  templateUrl: './payment-detail.component.html',
  styleUrls: ['./payment-detail.component.css']
})
export class PaymentDetailComponent implements OnInit {
  payment: PaymentDTO | null = null;
  reservation: ReservationDTO | null = null;
  loading = true;
  loadingReservation = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private paymentService: PaymentService,
    private reservationService: ReservationService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadPayment(id);
    }
  }

  loadPayment(id: string): void {
    this.loading = true;
    this.paymentService.getById(id).subscribe({
      next: (data) => {
        this.payment = data;
        this.loading = false;
        this.loadReservation(data.reservationId);
      },
      error: (err) => {
        console.error('Error loading payment', err);
        this.loading = false;
      }
    });
  }

  loadReservation(reservationId: string): void {
    this.loadingReservation = true;
    this.reservationService.getById(reservationId).subscribe({
      next: (data) => {
        this.reservation = data;
        this.loadingReservation = false;
      },
      error: (err) => {
        console.error('Error loading reservation', err);
        this.loadingReservation = false;
      }
    });
  }

  refundPayment(): void {
    if (this.payment && confirm('Are you sure you want to refund this payment?')) {
      this.paymentService.refund(this.payment.id).subscribe({
        next: () => {
          alert('Payment refunded successfully');
          this.loadPayment(this.payment!.id);
        },
        error: (err) => {
          alert('Failed to refund payment');
          console.error('Error:', err);
        }
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/payments']);
  }

  viewReservation(): void {
    if (this.payment) {
      this.router.navigate(['/reservations', this.payment.reservationId]);
    }
  }

  getStatusClass(status: string): string {
    const classes: any = {
      'COMPLETED': 'badge-success',
      'FAILED': 'badge-danger',
      'REFUNDED': 'badge-warning'
    };
    return classes[status] || 'badge-info';
  }
}
