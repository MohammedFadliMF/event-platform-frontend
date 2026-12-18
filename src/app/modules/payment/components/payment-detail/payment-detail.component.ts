import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { PaymentService } from '../../../../core/services/payment.service';
import { ReservationService } from '../../../../core/services/reservation.service';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastService } from '../../../../core/services/toast.service';
import { ConfirmDialogService } from '../../../../core/services/confirm-dialog.service';
import { extractProblemDetailMessage } from '../../../../core/interceptors/http-error.interceptor';
import { PaymentDTO, PaymentStatus } from '../../../../models/payment.model';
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
    public authService: AuthService,
    private toastService: ToastService,
    private confirmDialogService: ConfirmDialogService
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

  async refundPayment(): Promise<void> {
    if (!this.payment) return;
    const confirmed = await this.confirmDialogService.confirm({
      title: 'Refund Payment',
      message: 'Are you sure you want to refund this payment?',
      confirmLabel: 'Refund',
      danger: true
    });
    if (!confirmed) return;

    this.paymentService.refund(this.payment.id).subscribe({
      next: () => {
        this.toastService.showSuccess('Payment refunded successfully');
        this.loadPayment(this.payment!.id);
      },
      error: (err: HttpErrorResponse) => {
        this.toastService.showError(extractProblemDetailMessage(err));
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/payments']);
  }

  viewReservation(): void {
    if (this.payment) {
      this.router.navigate(['/reservations', this.payment.reservationId]);
    }
  }

  getStatusClass(status: PaymentStatus): string {
    const classes: Record<PaymentStatus, string> = {
      COMPLETED: 'badge-success',
      PENDING: 'badge-warning',
      FAILED: 'badge-danger',
      REFUNDED: 'badge-warning'
    };
    return classes[status] || 'badge-info';
  }
}
