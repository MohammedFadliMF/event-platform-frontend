import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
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

  private toBackendDate(dateStr: string): string {
    return dateStr && dateStr.length === 16 ? `${dateStr}:00` : dateStr;
  }

  private toBackendPayload(request: CreateEventRequest | UpdateEventRequest, includeStatus = false): Record<string, unknown> {
    const payload: Record<string, unknown> = {
      title: request.title,
      description: request.description,
      eventDate: this.toBackendDate(request.startDate),
      location: request.location,
      capacity: Number(request.totalTickets),
      price: Number(request.price),
      vipPrice: request.vipPrice != null && request.vipPrice !== ('' as any) ? Number(request.vipPrice) : null,
      earlyBirdPrice: request.earlyBirdPrice != null && request.earlyBirdPrice !== ('' as any) ? Number(request.earlyBirdPrice) : null,
      categoryIds: request.categoryId ? [Number(request.categoryId)] : [],
    };
    if (includeStatus) {
      payload['status'] = request.status;
    }
    return payload;
  }

  private fromBackendEvent(raw: any): EventDTO {
    const eventDate = raw.startDate ?? raw.eventDate ?? '';
    return {
      ...raw,
      id: String(raw.id),
      startDate: eventDate,
      endDate: raw.endDate ?? eventDate,
      vipPrice: raw.vipPrice ?? undefined,
      earlyBirdPrice: raw.earlyBirdPrice ?? undefined,
      totalTickets: raw.totalTickets ?? raw.capacity ?? 0,
      availableTickets: raw.availableTickets ?? raw.capacity ?? 0,
      organizerId: raw.organizerId ?? raw.organizerKeycloakId ?? '',
      organizerName: raw.organizerName || 'Organizer',
      category: raw.category ?? {
        id: raw.categoryIds?.length ? String(raw.categoryIds[0]) : '',
        name: raw.categoryNames?.length ? raw.categoryNames[0] : 'General',
      },
    };
  }

  getAll(): Observable<EventDTO[]> {
    return this.http
      .get<any[]>(this.apiUrl)
      .pipe(map((events) => events.map((e) => this.fromBackendEvent(e))));
  }

  getById(id: string): Observable<EventDTO> {
    return this.http
      .get<any>(`${this.apiUrl}/${id}`)
      .pipe(map((e) => this.fromBackendEvent(e)));
  }

  create(request: CreateEventRequest): Observable<EventDTO> {
    return this.http
      .post<any>(this.apiUrl, this.toBackendPayload(request, false))
      .pipe(map((e) => this.fromBackendEvent(e)));
  }

  update(id: string, request: UpdateEventRequest): Observable<EventDTO> {
    return this.http
      .put<any>(`${this.apiUrl}/${id}`, this.toBackendPayload(request, true))
      .pipe(map((e) => this.fromBackendEvent(e)));
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getMyEvents(): Observable<EventDTO[]> {
    return this.http
      .get<any[]>(`${this.apiUrl}/my-events`)
      .pipe(map((events) => events.map((e) => this.fromBackendEvent(e))));
  }

  search(request: EventSearchRequest): Observable<EventDTO[]> {
    return this.http
      .post<any[]>(`${this.apiUrl}/search`, request)
      .pipe(map((events) => events.map((e) => this.fromBackendEvent(e))));
  }

  updateTickets(id: string, availableTickets: number): Observable<EventDTO> {
    return this.http.patch<EventDTO>(`${this.apiUrl}/${id}/tickets`, null, {
      params: { quantity: String(availableTickets) },
    });
  }
}
