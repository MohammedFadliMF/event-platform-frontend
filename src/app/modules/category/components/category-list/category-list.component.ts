import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CategoryService } from '../../../../core/services/category.service';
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
    private router: Router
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
      error: (err) => {
        console.error('Error loading categories', err);
        alert('Failed to load categories');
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

  deleteCategory(category: CategoryDTO): void {
    if (confirm(`Are you sure you want to delete "${category.name}"?`)) {
      this.categoryService.delete(category.id).subscribe({
        next: () => {
          alert('Category deleted successfully');
          this.loadCategories();
        },
        error: (err) => {
          alert('Failed to delete category. It may be in use by events.');
          console.error('Error deleting category:', err);
        }
      });
    }
  }
}
