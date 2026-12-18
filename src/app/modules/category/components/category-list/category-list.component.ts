import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { CategoryService } from '../../../../core/services/category.service';
import { ToastService } from '../../../../core/services/toast.service';
import { ConfirmDialogService } from '../../../../core/services/confirm-dialog.service';
import { extractProblemDetailMessage } from '../../../../core/interceptors/http-error.interceptor';
import { CategoryDTO } from '../../../../models/category.model';

@Component({
  selector: 'app-category-list',
  templateUrl: './category-list.component.html',
  styleUrls: ['./category-list.component.css']
})
export class CategoryListComponent implements OnInit {
  categories: CategoryDTO[] = [];
  loading = true;

  constructor(
    private categoryService: CategoryService,
    private router: Router,
    private toastService: ToastService,
    private confirmDialogService: ConfirmDialogService
  ) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.loading = true;
    this.categoryService.getAll().subscribe({
      next: (data) => {
        this.categories = data;
        this.loading = false;
      },
      error: (err: HttpErrorResponse) => {
        this.toastService.showError(extractProblemDetailMessage(err));
        this.loading = false;
      }
    });
  }

  createCategory(): void {
    this.router.navigate(['/categories/new']);
  }

  editCategory(id: string): void {
    this.router.navigate(['/categories', id, 'edit']);
  }

  async deleteCategory(category: CategoryDTO): Promise<void> {
    const confirmed = await this.confirmDialogService.confirm({
      title: 'Delete Category',
      message: `Are you sure you want to delete "${category.name}"?`,
      confirmLabel: 'Delete',
      danger: true
    });
    if (!confirmed) return;

    this.categoryService.delete(category.id).subscribe({
      next: () => {
        this.toastService.showSuccess('Category deleted successfully');
        this.loadCategories();
      },
      error: (err: HttpErrorResponse) => {
        this.toastService.showError(extractProblemDetailMessage(err));
      }
    });
  }
}
