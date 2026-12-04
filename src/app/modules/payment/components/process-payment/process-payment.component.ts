import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PaymentService } from '../../../../core/services/payment.service';
import { ReservationService } from '../../../../core/services/reservation.service';
import { ReservationDTO } from '../../../../models/reservation.model';
import { PaymentMethod } from '../../../../models/payment.model';

@Component({
  selector: 'app-process-payment',
  templateUrl: './process-payment.component.html',
  styleUrls: ['./process-payment.component.css']
})
export class ProcessPaymentComponent implements OnInit {
  paymentForm: FormGroup;
  reservation: ReservationDTO | null = null;
  loading = false;
  loadingReservation = true;
  paymentMethods: PaymentMethod[] = ['CREDIT_CARD', 'PAYPAL', 'BANK_TRANSFER'];

  constructor(
    private fb: FormBuilder,
    private paymentService: PaymentService,
    private reservationService: ReservationService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.paymentForm = this.fb.group({
      reservationId: ['', Validators.required],
      paymentMethod: ['CREDIT_CARD', Validators.required]
    });
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const reservationId = params['reservationId'];
      if (reservationId) {
        this.paymentForm.patchValue({ reservationId });
        this.loadReservation(reservationId);
      } else {
        this.loadingReservation = false;
      }
    });
  }

  loadReservation(id: string): void {
    this.loadingReservation = true;
    this.reservationService.getById(id).subscribe({
      next: (data) => {
        this.reservation = data;
        this.loadingReservation = false;
      },
      error: (err) => {
        console.error('Error loading reservation', err);
        alert('Reservation not found');
        this.router.navigate(['/reservations']);
        this.loadingReservation = false;
      }
    });
  }

  onSubmit(): void {
    if (this.paymentForm.invalid) {
      Object.keys(this.paymentForm.controls).forEach(key => {
        const control = this.paymentForm.get(key);
        if (control?.invalid) {
          control.markAsTouched();
        }
      });
      return;
    }

    this.loading = true;
    const val = this.paymentForm.value;
    this.paymentService.process({
      reservationId: Number(val.reservationId),
      amount: Number(this.reservation?.totalAmount ?? 0),
      paymentMethod: val.paymentMethod
    }).subscribe({
      next: (payment) => {
        alert('Payment processed successfully!');
        this.router.navigate(['/payments', payment.id]);
      },
      error: (err) => {
        alert('Payment failed. Please try again.');
        console.error('Error processing payment:', err);
        this.loading = false;
      }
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
    const icons: any = {
      'CREDIT_CARD': 'credit_card',
      'PAYPAL': 'account_balance_wallet',
      'BANK_TRANSFER': 'account_balance'
    };
    return icons[method] || 'payment';
  }

  getMethodDescription(method: PaymentMethod): string {
    const descriptions: any = {
      'CREDIT_CARD': 'Pay securely with credit or debit card',
      'PAYPAL': 'Pay with your PayPal account',
      'BANK_TRANSFER': 'Pay via direct bank transfer'
    };
    return descriptions[method] || '';
  }
}
