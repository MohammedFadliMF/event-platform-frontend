import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ReservationListComponent } from './components/reservation-list/reservation-list.component';
import { ReservationDetailComponent } from './components/reservation-detail/reservation-detail.component';
import { CreateReservationComponent } from './components/create-reservation/create-reservation.component';

const routes: Routes = [
  { path: '', component: ReservationListComponent },
  { path: 'new', component: CreateReservationComponent },
  { path: ':id', component: ReservationDetailComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReservationRoutingModule { }
