import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  CategoryDTO,
  CreateCategoryRequest,
  UpdateCategoryRequest,
} from '../../models/category.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private apiUrl = `${environment.apiUrl}${environment.services.eventService}/api/categories`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<CategoryDTO[]> {
    return this.http.get<CategoryDTO[]>(this.apiUrl);
  }

  getById(id: string): Observable<CategoryDTO> {
    return this.http.get<CategoryDTO>(`${this.apiUrl}/${id}`);
  }

  create(request: CreateCategoryRequest): Observable<CategoryDTO> {
    return this.http.post<CategoryDTO>(this.apiUrl, request);
  }

  update(id: string, request: UpdateCategoryRequest): Observable<CategoryDTO> {
    return this.http.put<CategoryDTO>(`${this.apiUrl}/${id}`, request);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
