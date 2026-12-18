import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EventService } from '../../../../core/services/event.service';
import { TicketTypeService } from '../../../../core/services/ticket-type.service';
import { ToastService } from '../../../../core/services/toast.service';
import { ConfirmDialogService } from '../../../../core/services/confirm-dialog.service';
import { extractProblemDetailMessage } from '../../../../core/interceptors/http-error.interceptor';
import { fromLocalInputValue, toLocalInputValue } from '../../../../core/utils/date-utils';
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
    public authService: AuthService,
    private toastService: ToastService,
    private confirmDialogService: ConfirmDialogService
  ) {
    const now = new Date();
    const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    this.ticketTypeForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      description: [''],
      price: [0, [Validators.required, Validators.min(0)]],
      quota: [10, [Validators.required, Validators.min(1)]],
      saleStart: [toLocalInputValue(now), Validators.required],
      saleEnd: [toLocalInputValue(nextMonth), Validators.required],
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
      saleStart: toLocalInputValue(now),
      saleEnd: toLocalInputValue(nextMonth),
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
      saleStart: toLocalInputValue(tt.saleStart),
      saleEnd: toLocalInputValue(tt.saleEnd),
      minPerOrder: tt.minPerOrder,
      maxPerOrder: tt.maxPerOrder
    });
    this.showTicketTypeForm = true;
  }

  saveTicketType(): void {
    if (!this.event || this.ticketTypeForm.invalid) return;
    this.savingTicketType = true;
    const val = this.ticketTypeForm.value;

    const payload = {
      name: val.name,
      description: val.description,
      price: Number(val.price),
      quota: Number(val.quota),
      saleStart: fromLocalInputValue(val.saleStart),
      saleEnd: fromLocalInputValue(val.saleEnd),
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
      error: (err: HttpErrorResponse) => {
        this.savingTicketType = false;
        this.toastService.showError(extractProblemDetailMessage(err));
      }
    });
  }

  async deactivateTicketType(typeId: number): Promise<void> {
    if (!this.event) return;
    const confirmed = await this.confirmDialogService.confirm({
      title: 'Deactivate Ticket Type',
      message: 'Deactivate this ticket type?',
      confirmLabel: 'Deactivate',
      danger: true
    });
    if (!confirmed) return;

    this.ticketTypeService.deactivate(this.event.id, typeId).subscribe({
      next: () => {
        this.toastService.showSuccess('Ticket type deactivated');
        this.loadTicketTypes(this.event!.id);
        this.loadEvent(this.event!.id);
      },
      error: (err: HttpErrorResponse) => this.toastService.showError(extractProblemDetailMessage(err))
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

  async deleteEvent(): Promise<void> {
    if (!this.event) return;
    const confirmed = await this.confirmDialogService.confirm({
      title: 'Delete Event',
      message: 'Are you sure you want to delete this event?',
      confirmLabel: 'Delete',
      danger: true
    });
    if (!confirmed) return;

    this.eventService.delete(this.event.id).subscribe({
      next: () => {
        this.toastService.showSuccess('Event deleted successfully');
        this.router.navigate(['/events']);
      },
      error: (err: HttpErrorResponse) => {
        this.toastService.showError(extractProblemDetailMessage(err));
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/events']);
  }
}
