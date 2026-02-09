import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { EventService } from '../../../../core/services/event.service';
import { ReservationService } from '../../../../core/services/reservation.service';
import { EventDTO } from '../../../../models/event.model';

@Component({
  selector: 'app-create-reservation',
  templateUrl: './create-reservation.component.html',
  styleUrls: ['./create-reservation.component.css']
})
export class CreateReservationComponent implements OnInit {
  reservationForm: FormGroup;
  selectedEvent: EventDTO | null = null;
  events: EventDTO[] = [];
  loading = false;
  loadingEvents = true;

  constructor(
    private fb: FormBuilder,
    private eventService: EventService,
    private reservationService: ReservationService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.reservationForm = this.fb.group({
      eventId: ['', Validators.required],
      ticketCount: [1, [Validators.required, Validators.min(1)]]
    });
  }

  ngOnInit(): void {
    this.loadEvents();

    this.route.queryParams.subscribe(params => {
      const eventId = params['eventId'];
      if (eventId) {
        this.reservationForm.patchValue({ eventId });
        this.onEventChange();
      }
    });

    this.reservationForm.get('eventId')?.valueChanges.subscribe(() => {
      this.onEventChange();
    });
  }

  loadEvents(): void {
    this.loadingEvents = true;
    this.eventService.getAll().subscribe({
      next: (data) => {
        this.events = data.filter(e => e.status === 'PUBLISHED' && e.availableTickets > 0);
        this.loadingEvents = false;
      },
      error: (err) => {
        console.error('Error loading events', err);
        this.loadingEvents = false;
      }
    });
  }

  onEventChange(): void {
    const eventId = this.reservationForm.get('eventId')?.value;
    if (eventId) {
      this.eventService.getById(eventId).subscribe({
        next: (event) => {
          this.selectedEvent = event;
          const maxTickets = event.availableTickets;
          this.reservationForm.get('ticketCount')?.setValidators([
            Validators.required,
            Validators.min(1),
            Validators.max(maxTickets)
          ]);
          this.reservationForm.get('ticketCount')?.updateValueAndValidity();
        },
        error: (err) => console.error('Error loading event', err)
      });
    } else {
      this.selectedEvent = null;
    }
  }

  getTotalPrice(): number {
    if (!this.selectedEvent) return 0;
    const ticketCount = this.reservationForm.get('ticketCount')?.value || 0;
    return this.selectedEvent.price * ticketCount;
  }

  onSubmit(): void {
    if (this.reservationForm.invalid) {
      Object.keys(this.reservationForm.controls).forEach(key => {
        const control = this.reservationForm.get(key);
        if (control?.invalid) {
          control.markAsTouched();
        }
      });
      return;
    }

    this.loading = true;
    this.reservationService.create(this.reservationForm.value).subscribe({
      next: (reservation) => {
        alert('Reservation created successfully!');
        this.router.navigate(['/reservations', reservation.id]);
      },
      error: (err) => {
        alert('Failed to create reservation');
        console.error('Error creating reservation:', err);
        this.loading = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/events']);
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.reservationForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }
}
