import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ReservationRoutingModule } from './reservation-routing.module';
import { ReservationListComponent } from './components/reservation-list/reservation-list.component';
import { ReservationDetailComponent } from './components/reservation-detail/reservation-detail.component';
import { CreateReservationComponent } from './components/create-reservation/create-reservation.component';
import { SharedModule } from '../../shared/shared.module';

@NgModule({
  declarations: [
    ReservationListComponent,
    ReservationDetailComponent,
    CreateReservationComponent,
  ],
  imports: [SharedModule, ReservationRoutingModule],
})
export class ReservationModule {}
