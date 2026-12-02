import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { EventService } from '../../../../core/services/event.service';
import { CategoryService } from '../../../../core/services/category.service';
import { CategoryDTO } from '../../../../models/category.model';
import { EventStatus } from '../../../../models/event.model';

@Component({
  selector: 'app-event-form',
  templateUrl: './event-form.component.html',
  styleUrls: ['./event-form.component.css']
})
export class EventFormComponent implements OnInit {
  eventForm: FormGroup;
  categories: CategoryDTO[] = [];
  isEditMode = false;
  eventId: string | null = null;
  loading = false;
  loadingCategories = true;
  statuses: EventStatus[] = ['ACTIVE', 'CANCELLED', 'COMPLETED'];

  constructor(
    private fb: FormBuilder,
    private eventService: EventService,
    private categoryService: CategoryService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.eventForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      location: ['', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      categoryId: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(0)]],
      vipPrice: [null, [Validators.min(0)]],
      earlyBirdPrice: [null, [Validators.min(0)]],
      totalTickets: [0, [Validators.required, Validators.min(1)]],
      status: ['ACTIVE', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadCategories();

    this.eventId = this.route.snapshot.paramMap.get('id');
    if (this.eventId) {
      this.isEditMode = true;
      this.loadEvent(this.eventId);
    }
  }

  loadCategories(): void {
    this.loadingCategories = true;
    this.categoryService.getAll().subscribe({
      next: (data) => {
        this.categories = data;
        this.loadingCategories = false;
      },
      error: (err) => {
        console.error('Failed to load categories', err);
        alert('Failed to load categories. Please refresh the page.');
        this.loadingCategories = false;
      }
    });
  }

  loadEvent(id: string): void {
    this.loading = true;
    this.eventService.getById(id).subscribe({
      next: (event) => {
        this.eventForm.patchValue({
          title: event.title,
          description: event.description,
          location: event.location,
          startDate: this.formatDateForInput(event.startDate),
          endDate: this.formatDateForInput(event.endDate),
          categoryId: event.category.id,
          price: event.price,
          vipPrice: event.vipPrice ?? null,
          earlyBirdPrice: event.earlyBirdPrice ?? null,
          totalTickets: event.totalTickets,
          status: event.status
        });
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load event', err);
        alert('Failed to load event');
        this.router.navigate(['/events']);
        this.loading = false;
      }
    });
  }

  formatDateForInput(dateString: string): string {
    const date = new Date(dateString);
    return date.toISOString().slice(0, 16);
  }

  onSubmit(): void {
    if (this.eventForm.invalid) {
      Object.keys(this.eventForm.controls).forEach(key => {
        const control = this.eventForm.get(key);
        if (control?.invalid) {
          control.markAsTouched();
        }
      });
      return;
    }

    this.loading = true;
    const formValue = this.eventForm.value;

    if (this.isEditMode && this.eventId) {
      this.eventService.update(this.eventId, formValue).subscribe({
        next: (event) => {
          alert('Event updated successfully!');
          this.router.navigate(['/events', event.id]);
        },
        error: (err) => {
          alert('Failed to update event');
          console.error('Error updating event:', err);
          this.loading = false;
        }
      });
    } else {
      this.eventService.create(formValue).subscribe({
        next: (event) => {
          alert('Event created successfully!');
          this.router.navigate(['/events', event.id]);
        },
        error: (err) => {
          alert('Failed to create event');
          console.error('Error creating event:', err);
          this.loading = false;
        }
      });
    }
  }

  cancel(): void {
    if (this.isEditMode && this.eventId) {
      this.router.navigate(['/events', this.eventId]);
    } else {
      this.router.navigate(['/events']);
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.eventForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }
}
