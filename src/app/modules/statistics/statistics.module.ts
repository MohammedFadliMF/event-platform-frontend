import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { StatisticsRoutingModule } from './statistics-routing.module';
import { StatisticsComponent } from './components/statistics/statistics.component';
import { SharedModule } from '../../shared/shared.module';

@NgModule({
  declarations: [StatisticsComponent],
  imports: [SharedModule, StatisticsRoutingModule],
})
export class StatisticsModule {}
