import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { EventService } from '../../../../core/services/event.service';
import { TicketTypeService } from '../../../../core/services/ticket-type.service';
import { ReservationService } from '../../../../core/services/reservation.service';
import { ToastService } from '../../../../core/services/toast.service';
import { extractProblemDetailMessage } from '../../../../core/interceptors/http-error.interceptor';
import { EventDTO } from '../../../../models/event.model';
import { TicketTypeDTO } from '../../../../models/ticket-type.model';

@Component({
  selector: 'app-create-reservation',
  templateUrl: './create-reservation.component.html',
  styleUrls: ['./create-reservation.component.css']
})
export class CreateReservationComponent implements OnInit {
  reservationForm: FormGroup;
  selectedEvent: EventDTO | null = null;
  events: EventDTO[] = [];
  ticketTypes: TicketTypeDTO[] = [];
  loading = false;
  loadingEvents = true;

  constructor(
    private fb: FormBuilder,
    private eventService: EventService,
    private ticketTypeService: TicketTypeService,
    private reservationService: ReservationService,
    private route: ActivatedRoute,
    private router: Router,
    private toastService: ToastService
  ) {
    this.reservationForm = this.fb.group({
      eventId: ['', Validators.required],
      items: this.fb.array([])
    });
  }

  get items(): FormArray {
    return this.reservationForm.get('items') as FormArray;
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
        this.events = data.filter(e => e.status === 'ACTIVE' && e.availableTickets > 0);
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
    this.items.clear();
    this.ticketTypes = [];

    if (!eventId) {
      this.selectedEvent = null;
      return;
    }

    this.eventService.getById(eventId).subscribe({
      next: (event) => {
        this.selectedEvent = event;
      },
      error: (err) => console.error('Error loading event', err)
    });

    this.ticketTypeService.getByEvent(eventId).subscribe({
      next: (types) => {
        this.ticketTypes = types.filter(t => t.active && t.available > 0);
        if (this.ticketTypes.length > 0) {
          this.addItem(this.ticketTypes[0].id);
        }
      },
      error: (err) => console.error('Error loading ticket types', err)
    });
  }

  addItem(defaultTicketTypeId?: number): void {
    const typeId = defaultTicketTypeId ?? (this.ticketTypes[0]?.id ?? '');
    const selectedType = this.getTicketTypeById(typeId);
    const min = selectedType?.minPerOrder ?? 1;

    this.items.push(
      this.fb.group({
        ticketTypeId: [typeId, Validators.required],
        quantity: [min, [Validators.required, Validators.min(1)]]
      })
    );
  }

  removeItem(index: number): void {
    if (this.items.length > 1) {
      this.items.removeAt(index);
    }
  }

  getTicketTypeById(id: number | string): TicketTypeDTO | undefined {
    return this.ticketTypes.find(t => t.id === Number(id));
  }

  getLineTotal(index: number): number {
    const row = this.items.at(index)?.value;
    if (!row) return 0;
    const type = this.getTicketTypeById(row.ticketTypeId);
    return type ? type.price * (Number(row.quantity) || 0) : 0;
  }

  getTotalPrice(): number {
    let total = 0;
    for (let i = 0; i < this.items.length; i++) {
      total += this.getLineTotal(i);
    }
    return total;
  }

  onSubmit(): void {
    if (this.reservationForm.invalid || this.items.length === 0) {
      this.reservationForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const val = this.reservationForm.value;
    this.reservationService.create({
      eventId: Number(val.eventId),
      items: (val.items as Array<{ ticketTypeId: number | string; quantity: number | string }>).map((i) => ({
        ticketTypeId: Number(i.ticketTypeId),
        quantity: Number(i.quantity)
      }))
    }).subscribe({
      next: (reservation) => {
        this.toastService.showSuccess('Reservation created successfully!');
        this.router.navigate(['/reservations', reservation.id]);
      },
      error: (err: HttpErrorResponse) => {
        this.toastService.showError(extractProblemDetailMessage(err));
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
