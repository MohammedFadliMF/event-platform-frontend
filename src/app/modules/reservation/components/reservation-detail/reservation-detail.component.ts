import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { ReservationService } from '../../../../core/services/reservation.service';
import { PaymentService } from '../../../../core/services/payment.service';
import { ToastService } from '../../../../core/services/toast.service';
import { ConfirmDialogService } from '../../../../core/services/confirm-dialog.service';
import { extractProblemDetailMessage } from '../../../../core/interceptors/http-error.interceptor';
import {
  ReservationDTO,
  ReservationStatus,
  TicketStatus,
} from '../../../../models/reservation.model';
import { PaymentDTO, PaymentStatus } from '../../../../models/payment.model';

@Component({
  selector: 'app-reservation-detail',
  templateUrl: './reservation-detail.component.html',
  styleUrls: ['./reservation-detail.component.css'],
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
    private paymentService: PaymentService,
    private toastService: ToastService,
    private confirmDialogService: ConfirmDialogService,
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
        this.loadPayment(data.id);
      },
      error: (err: HttpErrorResponse) => {
        this.toastService.showError(extractProblemDetailMessage(err));
        this.loading = false;
      },
    });
  }

  loadPayment(reservationId: string): void {
    this.loadingPayment = true;
    this.paymentService.getByReservation(reservationId).subscribe({
      next: (data) => {
        this.payment = data;
        this.loadingPayment = false;
      },
      error: () => {
        this.payment = null;
        this.loadingPayment = false;
      },
    });
  }

  processPayment(): void {
    if (this.reservation) {
      this.router.navigate(['/payments/process'], {
        queryParams: { reservationId: this.reservation.id },
      });
    }
  }

  async cancelReservation(): Promise<void> {
    if (!this.reservation) return;
    const confirmed = await this.confirmDialogService.confirm({
      title: 'Cancel Reservation',
      message: 'Are you sure you want to cancel this reservation?',
      confirmLabel: 'Cancel Reservation',
      danger: true,
    });
    if (!confirmed) return;

    this.reservationService.cancel(this.reservation.id).subscribe({
      next: () => {
        this.toastService.showSuccess('Reservation cancelled successfully');
        this.loadReservation(this.reservation!.id);
      },
      error: (err: HttpErrorResponse) => {
        this.toastService.showError(extractProblemDetailMessage(err));
      },
    });
  }

  goBack(): void {
    this.router.navigate(['/reservations']);
  }

  getStatusClass(status: ReservationStatus): string {
    const classes: Record<ReservationStatus, string> = {
      CONFIRMED: 'badge-success',
      PENDING: 'badge-warning',
      CANCELLED: 'badge-danger',
      EXPIRED: 'badge-danger',
    };
    return classes[status] || 'badge-info';
  }

  getTicketStatusClass(status: TicketStatus): string {
    const classes: Record<TicketStatus, string> = {
      RESERVED: 'badge-warning',
      SOLD: 'badge-success',
      USED: 'badge-info',
      CANCELLED: 'badge-danger',
      EXPIRED: 'badge-danger',
      REFUNDED: 'badge-warning',
    };
    return classes[status] || 'badge-info';
  }

  getPaymentStatusClass(status: PaymentStatus): string {
    const classes: Record<PaymentStatus, string> = {
      COMPLETED: 'badge-success',
      PENDING: 'badge-warning',
      FAILED: 'badge-danger',
      REFUNDED: 'badge-warning',
    };
    return classes[status] || 'badge-info';
  }
}
