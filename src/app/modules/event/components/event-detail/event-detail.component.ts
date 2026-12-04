import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EventService } from '../../../../core/services/event.service';
import { TicketTypeService } from '../../../../core/services/ticket-type.service';
import { EventDTO } from '../../../../models/event.model';
import { TicketTypeDTO } from '../../../../models/ticket-type.model';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-event-detail',
  templateUrl: './event-detail.component.html',
  styleUrls: ['./event-detail.component.css']
})
export class EventDetailComponent implements OnInit {
  event: EventDTO | null = null;
  ticketTypes: TicketTypeDTO[] = [];
  ticketTypeForm: FormGroup;
  showTicketTypeForm = false;
  editingTicketTypeId: number | null = null;
  savingTicketType = false;
  loading = true;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private eventService: EventService,
    private ticketTypeService: TicketTypeService,
    public authService: AuthService
  ) {
    const now = new Date();
    const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    this.ticketTypeForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      description: [''],
      price: [0, [Validators.required, Validators.min(0)]],
      quota: [10, [Validators.required, Validators.min(1)]],
      saleStart: [now.toISOString().slice(0, 16), Validators.required],
      saleEnd: [nextMonth.toISOString().slice(0, 16), Validators.required],
      minPerOrder: [1, [Validators.required, Validators.min(1)]],
      maxPerOrder: [10, [Validators.required, Validators.min(1)]]
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadEvent(id);
      this.loadTicketTypes(id);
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

  loadTicketTypes(eventId: string): void {
    this.ticketTypeService.getByEvent(eventId).subscribe({
      next: (types) => (this.ticketTypes = types),
      error: (err) => console.error('Error loading ticket types:', err)
    });
  }

  canManageTicketTypes(): boolean {
    if (!this.event) return false;
    return this.authService.isAdmin() ||
      (this.authService.isOrganizer() && this.event.organizerId === this.authService.getUserId());
  }

  openCreateTicketType(): void {
    this.editingTicketTypeId = null;
    const now = new Date();
    const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    this.ticketTypeForm.reset({
      name: '',
      description: '',
      price: 0,
      quota: 10,
      saleStart: now.toISOString().slice(0, 16),
      saleEnd: nextMonth.toISOString().slice(0, 16),
      minPerOrder: 1,
      maxPerOrder: 10
    });
    this.showTicketTypeForm = true;
  }

  openEditTicketType(tt: TicketTypeDTO): void {
    this.editingTicketTypeId = tt.id;
    this.ticketTypeForm.patchValue({
      name: tt.name,
      description: tt.description || '',
      price: tt.price,
      quota: tt.quota,
      saleStart: tt.saleStart ? tt.saleStart.slice(0, 16) : '',
      saleEnd: tt.saleEnd ? tt.saleEnd.slice(0, 16) : '',
      minPerOrder: tt.minPerOrder,
      maxPerOrder: tt.maxPerOrder
    });
    this.showTicketTypeForm = true;
  }

  saveTicketType(): void {
    if (!this.event || this.ticketTypeForm.invalid) return;
    this.savingTicketType = true;
    const val = this.ticketTypeForm.value;
    const toIso = (s: string) => (s && s.length === 16 ? `${s}:00` : s);

    const payload = {
      name: val.name,
      description: val.description,
      price: Number(val.price),
      quota: Number(val.quota),
      saleStart: toIso(val.saleStart),
      saleEnd: toIso(val.saleEnd),
      minPerOrder: Number(val.minPerOrder),
      maxPerOrder: Number(val.maxPerOrder)
    };

    const req$ = this.editingTicketTypeId
      ? this.ticketTypeService.update(this.event.id, this.editingTicketTypeId, payload)
      : this.ticketTypeService.create(this.event.id, payload);

    req$.subscribe({
      next: () => {
        this.savingTicketType = false;
        this.showTicketTypeForm = false;
        this.editingTicketTypeId = null;
        this.loadTicketTypes(this.event!.id);
        this.loadEvent(this.event!.id);
      },
      error: (err) => {
        this.savingTicketType = false;
        alert(err?.error?.detail || err?.error?.message || 'Failed to save ticket type');
      }
    });
  }

  deactivateTicketType(typeId: number): void {
    if (!this.event || !confirm('Deactivate this ticket type?')) return;
    this.ticketTypeService.deactivate(this.event.id, typeId).subscribe({
      next: () => {
        this.loadTicketTypes(this.event!.id);
        this.loadEvent(this.event!.id);
      },
      error: (err) => alert(err?.error?.detail || 'Failed to deactivate ticket type')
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
