import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { EventService } from '../../../../core/services/event.service';
import { EventDTO } from '../../../../models/event.model';

@Component({
  selector: 'app-my-events',
  templateUrl: './my-events.component.html',
  styleUrls: ['./my-events.component.css']
})
export class MyEventsComponent implements OnInit {
  events: EventDTO[] = [];
  loading = true;

  constructor(
    private eventService: EventService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadMyEvents();
  }

  loadMyEvents(): void {
    this.loading = true;
    this.eventService.getMyEvents().subscribe({
      next: (data) => {
        this.events = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading my events', err);
        this.loading = false;
      }
    });
  }

  viewEvent(id: string): void {
    this.router.navigate(['/events', id]);
  }

  editEvent(id: string): void {
    this.router.navigate(['/events', id, 'edit']);
  }

  createEvent(): void {
    this.router.navigate(['/events/new']);
  }

  viewReservations(eventId: string): void {
    this.router.navigate(['/reservations'], {
      queryParams: { eventId }
    });
  }

  deleteEvent(event: EventDTO): void {
    if (confirm(`Are you sure you want to delete "${event.title}"?`)) {
      this.eventService.delete(event.id).subscribe({
        next: () => {
          alert('Event deleted successfully');
          this.loadMyEvents();
        },
        error: (err) => {
          alert('Failed to delete event');
          console.error('Error deleting event:', err);
        }
      });
    }
  }

  getStatusClass(status: string): string {
    const classes: any = {
      'ACTIVE': 'badge-success',
      'COMPLETED': 'badge-warning',
      'CANCELLED': 'badge-danger'
    };
    return classes[status] || 'badge-info';
  }
}
