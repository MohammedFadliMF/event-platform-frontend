import { NgModule } from '@angular/core';

import { PaymentRoutingModule } from './payment-routing.module';
import { PaymentListComponent } from './components/payment-list/payment-list.component';
import { PaymentDetailComponent } from './components/payment-detail/payment-detail.component';
import { ProcessPaymentComponent } from './components/process-payment/process-payment.component';
import { SharedModule } from '../../shared/shared.module';

@NgModule({
  declarations: [
    PaymentListComponent,
    PaymentDetailComponent,
    ProcessPaymentComponent,
  ],
  imports: [SharedModule, PaymentRoutingModule],
})
export class PaymentModule {}
