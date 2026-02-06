import { NgModule } from '@angular/core';
import { EventRoutingModule } from './event-routing.module';
import { EventListComponent } from './components/event-list/event-list.component';
import { EventDetailComponent } from './components/event-detail/event-detail.component';
import { EventFormComponent } from './components/event-form/event-form.component';
import { MyEventsComponent } from './components/my-events/my-events.component';
import { SharedModule } from '../../shared/shared.module';

@NgModule({
  declarations: [
    EventListComponent,
    EventDetailComponent,
    EventFormComponent,
    MyEventsComponent,
  ],
  imports: [SharedModule, EventRoutingModule],
})
export class EventModule {}
