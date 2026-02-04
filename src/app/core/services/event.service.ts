import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  EventDTO,
  CreateEventRequest,
  UpdateEventRequest,
  EventSearchRequest,
} from '../../models/event.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class EventService {
  private apiUrl = `${environment.apiUrl}${environment.services.eventService}/api/events`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<EventDTO[]> {
    return this.http.get<EventDTO[]>(this.apiUrl);
  }

  getById(id: string): Observable<EventDTO> {
    return this.http.get<EventDTO>(`${this.apiUrl}/${id}`);
  }

  create(request: CreateEventRequest): Observable<EventDTO> {
    return this.http.post<EventDTO>(this.apiUrl, request);
  }

  update(id: string, request: UpdateEventRequest): Observable<EventDTO> {
    return this.http.put<EventDTO>(`${this.apiUrl}/${id}`, request);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getMyEvents(): Observable<EventDTO[]> {
    return this.http.get<EventDTO[]>(`${this.apiUrl}/my-events`);
  }

  search(request: EventSearchRequest): Observable<EventDTO[]> {
    return this.http.post<EventDTO[]>(`${this.apiUrl}/search`, request);
  }

  updateTickets(id: string, availableTickets: number): Observable<EventDTO> {
    return this.http.patch<EventDTO>(`${this.apiUrl}/${id}/tickets`, {
      availableTickets,
    });
  }
}
