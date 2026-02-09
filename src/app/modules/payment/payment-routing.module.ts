import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PaymentListComponent } from './components/payment-list/payment-list.component';
import { PaymentDetailComponent } from './components/payment-detail/payment-detail.component';
import { ProcessPaymentComponent } from './components/process-payment/process-payment.component';

const routes: Routes = [
  { path: '', component: PaymentListComponent },
  { path: 'process', component: ProcessPaymentComponent },
  { path: ':id', component: PaymentDetailComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PaymentRoutingModule { }
