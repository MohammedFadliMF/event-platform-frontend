import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  CreateTicketTypeRequest,
  TicketTypeDTO,
  UpdateTicketTypeRequest,
} from '../../models/ticket-type.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class TicketTypeService {
  private baseUrl = `${environment.apiUrl}${environment.services.eventService}/api/events`;

  constructor(private http: HttpClient) {}

  getByEvent(eventId: string | number): Observable<TicketTypeDTO[]> {
    return this.http.get<TicketTypeDTO[]>(`${this.baseUrl}/${eventId}/ticket-types`);
  }

  create(eventId: string | number, request: CreateTicketTypeRequest): Observable<TicketTypeDTO> {
    return this.http.post<TicketTypeDTO>(`${this.baseUrl}/${eventId}/ticket-types`, request);
  }

  update(
    eventId: string | number,
    typeId: number,
    request: UpdateTicketTypeRequest,
  ): Observable<TicketTypeDTO> {
    return this.http.put<TicketTypeDTO>(`${this.baseUrl}/${eventId}/ticket-types/${typeId}`, request);
  }

  deactivate(eventId: string | number, typeId: number): Observable<TicketTypeDTO> {
    return this.http.patch<TicketTypeDTO>(
      `${this.baseUrl}/${eventId}/ticket-types/${typeId}/deactivate`,
      {},
    );
  }
}
