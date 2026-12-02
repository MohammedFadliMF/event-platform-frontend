import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  ReservationDTO,
  CreateReservationRequest,
} from '../../models/reservation.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ReservationService {
  private apiUrl = `${environment.apiUrl}${environment.services.ticketService}/api/reservations`;

  constructor(private http: HttpClient) {}

  create(request: CreateReservationRequest): Observable<ReservationDTO> {
    return this.http.post<ReservationDTO>(this.apiUrl, request);
  }

  confirm(id: string): Observable<ReservationDTO> {
    return this.http.patch<ReservationDTO>(`${this.apiUrl}/${id}/confirm`, {});
  }

  cancel(id: string): Observable<ReservationDTO> {
    return this.http.patch<ReservationDTO>(`${this.apiUrl}/${id}/cancel`, {});
  }

  getMyReservations(): Observable<ReservationDTO[]> {
    return this.http.get<ReservationDTO[]>(`${this.apiUrl}/my-reservations`);
  }

  getById(id: string): Observable<ReservationDTO> {
    return this.http.get<ReservationDTO>(`${this.apiUrl}/${id}`);
  }

  getByEvent(eventId: string): Observable<ReservationDTO[]> {
    return this.http.get<ReservationDTO[]>(`${this.apiUrl}/event/${eventId}`);
  }
}
