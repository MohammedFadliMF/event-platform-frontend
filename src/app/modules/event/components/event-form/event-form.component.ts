import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { EventService } from '../../../../core/services/event.service';
import { CategoryService } from '../../../../core/services/category.service';
import { ToastService } from '../../../../core/services/toast.service';
import { extractProblemDetailMessage } from '../../../../core/interceptors/http-error.interceptor';
import { toLocalInputValue } from '../../../../core/utils/date-utils';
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
    private router: Router,
    private toastService: ToastService
  ) {
    this.eventForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      location: ['', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      categoryId: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(0)]],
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
      error: (err: HttpErrorResponse) => {
        this.toastService.showError(extractProblemDetailMessage(err));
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
          totalTickets: event.totalTickets,
          status: event.status
        });
        this.loading = false;
      },
      error: (err: HttpErrorResponse) => {
        this.toastService.showError(extractProblemDetailMessage(err));
        this.router.navigate(['/events']);
        this.loading = false;
      }
    });
  }

  formatDateForInput(dateString: string): string {
    return toLocalInputValue(dateString);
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
          this.toastService.showSuccess('Event updated successfully!');
          this.router.navigate(['/events', event.id]);
        },
        error: (err: HttpErrorResponse) => {
          this.toastService.showError(extractProblemDetailMessage(err));
          this.loading = false;
        }
      });
    } else {
      this.eventService.create(formValue).subscribe({
        next: (event) => {
          this.toastService.showSuccess('Event created successfully!');
          this.router.navigate(['/events', event.id]);
        },
        error: (err: HttpErrorResponse) => {
          this.toastService.showError(extractProblemDetailMessage(err));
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
