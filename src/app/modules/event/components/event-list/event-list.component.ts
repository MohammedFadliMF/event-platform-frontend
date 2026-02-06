import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { EventDTO } from '../../../../models/event.model';
import { EventService } from '../../../../core/services/event.service';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-event-list',
  templateUrl: './event-list.component.html',
  styleUrls: ['./event-list.component.css'],
})
export class EventListComponent implements OnInit {
  events: EventDTO[] = [];
  filteredEvents: EventDTO[] = [];
  loading = true;
  searchQuery = '';

  constructor(
    private eventService: EventService,
    private router: Router,
    private route: ActivatedRoute,
    public authService: AuthService,
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.searchQuery = params['search'] || '';
      this.loadEvents();
    });
  }

  loadEvents(): void {
    this.loading = true;
    this.eventService.getAll().subscribe({
      next: (data) => {
        this.events = data;
        this.filterEvents();
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading events', err);
        this.loading = false;
      },
    });
  }

  filterEvents(): void {
    if (this.searchQuery) {
      this.filteredEvents = this.events.filter(
        (e) =>
          e.title.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
          e.description.toLowerCase().includes(this.searchQuery.toLowerCase()),
      );
    } else {
      this.filteredEvents = [...this.events];
    }
  }

  viewEvent(id: string): void {
    this.router.navigate(['/events', id]);
  }

  createEvent(): void {
    this.router.navigate(['/events/new']);
  }
}
