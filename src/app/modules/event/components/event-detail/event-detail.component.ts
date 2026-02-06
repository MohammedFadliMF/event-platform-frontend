import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EventService } from '../../../../core/services/event.service';
import { EventDTO } from '../../../../models/event.model';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-event-detail',
  templateUrl: './event-detail.component.html',
  styleUrls: ['./event-detail.component.css']
})
export class EventDetailComponent implements OnInit {
  event: EventDTO | null = null;
  loading = true;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private eventService: EventService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadEvent(id);
    }
  }

  loadEvent(id: string): void {
    this.loading = true;
    this.eventService.getById(id).subscribe({
      next: (data) => {
        this.event = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Event not found';
        this.loading = false;
        console.error('Error loading event:', err);
      }
    });
  }

  reserveTickets(): void {
    if (this.event) {
      this.router.navigate(['/reservations/new'], {
        queryParams: { eventId: this.event.id }
      });
    }
  }

  editEvent(): void {
    if (this.event) {
      this.router.navigate(['/events', this.event.id, 'edit']);
    }
  }

  deleteEvent(): void {
    if (this.event && confirm('Are you sure you want to delete this event?')) {
      this.eventService.delete(this.event.id).subscribe({
        next: () => {
          alert('Event deleted successfully');
          this.router.navigate(['/events']);
        },
        error: (err) => {
          alert('Failed to delete event');
          console.error('Error deleting event:', err);
        }
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/events']);
  }
}
