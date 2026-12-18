import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PaymentService } from '../../../../core/services/payment.service';
import { ReservationService } from '../../../../core/services/reservation.service';
import { ToastService } from '../../../../core/services/toast.service';
import { extractProblemDetailMessage } from '../../../../core/interceptors/http-error.interceptor';
import {
  PaymentMethod,
  ProcessPaymentRequest,
} from '../../../../models/payment.model';
import { ReservationDTO } from '../../../../models/reservation.model';

@Component({
  selector: 'app-process-payment',
  templateUrl: './process-payment.component.html',
  styleUrls: ['./process-payment.component.css'],
})
export class ProcessPaymentComponent implements OnInit {
  paymentForm: FormGroup;
  reservation: ReservationDTO | null = null;
  loading = false;
  loadingReservation = true;
  errorMessage: string | null = null;
  paymentMethods: PaymentMethod[] = ['CREDIT_CARD', 'PAYPAL', 'BANK_TRANSFER'];
  private idempotencyKey = '';

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private paymentService: PaymentService,
    private reservationService: ReservationService,
    private toastService: ToastService,
  ) {
    this.paymentForm = this.fb.group({
      paymentMethod: ['CREDIT_CARD', Validators.required],
    });
  }

  ngOnInit(): void {
    this.idempotencyKey = this.generateIdempotencyKey();
    const reservationId = this.route.snapshot.queryParamMap.get('reservationId');
    if (reservationId) {
      this.loadReservation(reservationId);
    } else {
      this.loadingReservation = false;
    }
  }

  loadReservation(id: string): void {
    this.loadingReservation = true;
    this.reservationService.getById(id).subscribe({
      next: (data) => {
        this.reservation = data;
        this.loadingReservation = false;
      },
      error: (err: HttpErrorResponse) => {
        this.toastService.showError(extractProblemDetailMessage(err));
        this.loadingReservation = false;
      },
    });
  }

  onSubmit(): void {
    if (this.paymentForm.invalid || !this.reservation || this.loading) {
      return;
    }

    this.loading = true;
    this.errorMessage = null;

    const request: ProcessPaymentRequest = {
      reservationId: Number(this.reservation.id),
      paymentMethod: this.paymentForm.value.paymentMethod as PaymentMethod,
    };

    this.paymentService.process(request, this.idempotencyKey).subscribe({
      next: (payment) => {
        this.loading = false;
        if (payment.status === 'COMPLETED') {
          this.toastService.showSuccess('Payment processed successfully!');
          this.router.navigate(['/payments', payment.id]);
        } else {
          this.idempotencyKey = this.generateIdempotencyKey();
          this.errorMessage = `Payment status: ${payment.status}. Please try again.`;
          this.toastService.showError(this.errorMessage);
        }
      },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.idempotencyKey = this.generateIdempotencyKey();
        this.errorMessage = extractProblemDetailMessage(err);
        this.toastService.showError(this.errorMessage);
      },
    });
  }

  cancel(): void {
    if (this.reservation) {
      this.router.navigate(['/reservations', this.reservation.id]);
    } else {
      this.router.navigate(['/reservations']);
    }
  }

  getMethodIcon(method: PaymentMethod): string {
    const icons: Record<PaymentMethod, string> = {
      CREDIT_CARD: 'credit_card',
      PAYPAL: 'account_balance_wallet',
      BANK_TRANSFER: 'account_balance',
    };
    return icons[method] || 'payment';
  }

  getMethodDescription(method: PaymentMethod): string {
    const descriptions: Record<PaymentMethod, string> = {
      CREDIT_CARD: 'Simulated card payment authorization',
      PAYPAL: 'Simulated PayPal wallet checkout',
      BANK_TRANSFER: 'Simulated instant bank transfer',
    };
    return descriptions[method] || '';
  }

  private generateIdempotencyKey(): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return `pay-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }
}
