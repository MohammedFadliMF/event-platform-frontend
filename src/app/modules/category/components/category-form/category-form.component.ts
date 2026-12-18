import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CategoryService } from '../../../../core/services/category.service';
import { ToastService } from '../../../../core/services/toast.service';
import { extractProblemDetailMessage } from '../../../../core/interceptors/http-error.interceptor';

@Component({
  selector: 'app-category-form',
  templateUrl: './category-form.component.html',
  styleUrls: ['./category-form.component.css']
})
export class CategoryFormComponent implements OnInit {
  categoryForm: FormGroup;
  isEditMode = false;
  categoryId: string | null = null;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private categoryService: CategoryService,
    private route: ActivatedRoute,
    private router: Router,
    private toastService: ToastService
  ) {
    this.categoryForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      description: ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  ngOnInit(): void {
    this.categoryId = this.route.snapshot.paramMap.get('id');
    if (this.categoryId) {
      this.isEditMode = true;
      this.loadCategory(this.categoryId);
    }
  }

  loadCategory(id: string): void {
    this.loading = true;
    this.categoryService.getById(id).subscribe({
      next: (category) => {
        this.categoryForm.patchValue({
          name: category.name,
          description: category.description
        });
        this.loading = false;
      },
      error: (err: HttpErrorResponse) => {
        this.toastService.showError(extractProblemDetailMessage(err));
        this.router.navigate(['/categories']);
        this.loading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.categoryForm.invalid) {
      Object.keys(this.categoryForm.controls).forEach(key => {
        const control = this.categoryForm.get(key);
        if (control?.invalid) {
          control.markAsTouched();
        }
      });
      return;
    }

    this.loading = true;
    const formValue = this.categoryForm.value;

    if (this.isEditMode && this.categoryId) {
      this.categoryService.update(this.categoryId, formValue).subscribe({
        next: () => {
          this.toastService.showSuccess('Category updated successfully!');
          this.router.navigate(['/categories']);
        },
        error: (err: HttpErrorResponse) => {
          this.toastService.showError(extractProblemDetailMessage(err));
          this.loading = false;
        }
      });
    } else {
      this.categoryService.create(formValue).subscribe({
        next: () => {
          this.toastService.showSuccess('Category created successfully!');
          this.router.navigate(['/categories']);
        },
        error: (err: HttpErrorResponse) => {
          this.toastService.showError(extractProblemDetailMessage(err));
          this.loading = false;
        }
      });
    }
  }

  cancel(): void {
    this.router.navigate(['/categories']);
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.categoryForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }
}
