import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { PaymentService } from '../../../../core/services/payment.service';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastService } from '../../../../core/services/toast.service';
import { extractProblemDetailMessage } from '../../../../core/interceptors/http-error.interceptor';
import {
  PaymentDTO,
  PaymentMethod,
  PaymentStatus,
} from '../../../../models/payment.model';

@Component({
  selector: 'app-payment-list',
  templateUrl: './payment-list.component.html',
  styleUrls: ['./payment-list.component.css']
})
export class PaymentListComponent implements OnInit {
  payments: PaymentDTO[] = [];
  loading = true;
  currentPage = 0;
  totalPages = 0;
  totalElements = 0;

  constructor(
    private paymentService: PaymentService,
    public authService: AuthService,
    private router: Router,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadPayments();
  }

  loadPayments(page = 0): void {
    this.loading = true;
    const req$ = this.authService.isAdmin()
      ? this.paymentService.getAll(page, 20)
      : this.paymentService.getMine(page, 20);

    req$.subscribe({
      next: (data) => {
        this.payments = data.content ?? [];
        this.currentPage = data.number ?? 0;
        this.totalPages = data.totalPages ?? 0;
        this.totalElements = data.totalElements ?? this.payments.length;
        this.loading = false;
      },
      error: (err: HttpErrorResponse) => {
        this.toastService.showError(extractProblemDetailMessage(err));
        this.loading = false;
      }
    });
  }

  viewPayment(id: string): void {
    this.router.navigate(['/payments', id]);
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

  getMethodIcon(method: PaymentMethod): string {
    const icons: Record<PaymentMethod, string> = {
      CREDIT_CARD: 'credit_card',
      PAYPAL: 'account_balance_wallet',
      BANK_TRANSFER: 'account_balance'
    };
    return icons[method] || 'payment';
  }
}
