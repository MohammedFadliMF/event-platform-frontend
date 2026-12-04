import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PaymentService } from '../../../../core/services/payment.service';
import { AuthService } from '../../../../core/services/auth.service';
import { PaymentDTO } from '../../../../models/payment.model';

@Component({
  selector: 'app-payment-list',
  templateUrl: './payment-list.component.html',
  styleUrls: ['./payment-list.component.css']
})
export class PaymentListComponent implements OnInit {
  payments: PaymentDTO[] = [];
  loading = true;

  constructor(
    private paymentService: PaymentService,
    public authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadPayments();
  }

  loadPayments(): void {
    this.loading = true;
    this.paymentService.getAll().subscribe({
      next: (data) => {
        this.payments = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading payments', err);
        this.loading = false;
      }
    });
  }

  viewPayment(id: string): void {
    this.router.navigate(['/payments', id]);
  }

  getStatusClass(status: string): string {
    const classes: any = {
      'COMPLETED': 'badge-success',
      'PENDING': 'badge-warning',
      'FAILED': 'badge-danger',
      'REFUNDED': 'badge-warning'
    };
    return classes[status] || 'badge-info';
  }

  getMethodIcon(method: string): string {
    const icons: any = {
      'CREDIT_CARD': 'credit_card',
      'PAYPAL': 'account_balance_wallet',
      'BANK_TRANSFER': 'account_balance'
    };
    return icons[method] || 'payment';
  }
}
