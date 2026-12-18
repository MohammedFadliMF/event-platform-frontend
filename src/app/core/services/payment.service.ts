import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  PageResponse,
  PaymentDTO,
  ProcessPaymentRequest,
} from '../../models/payment.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class PaymentService {
  private apiUrl = `${environment.apiUrl}${environment.services.paymentService}/api/payments`;

  constructor(private http: HttpClient) {}

  process(
    request: ProcessPaymentRequest,
    idempotencyKey: string,
  ): Observable<PaymentDTO> {
    const headers = new HttpHeaders({ 'Idempotency-Key': idempotencyKey });
    return this.http.post<PaymentDTO>(`${this.apiUrl}/process`, request, {
      headers,
    });
  }

  refund(id: string): Observable<PaymentDTO> {
    return this.http.post<PaymentDTO>(`${this.apiUrl}/${id}/refund`, {});
  }

  getById(id: string): Observable<PaymentDTO> {
    return this.http.get<PaymentDTO>(`${this.apiUrl}/${id}`);
  }

  getByReservation(reservationId: string): Observable<PaymentDTO> {
    return this.http.get<PaymentDTO>(
      `${this.apiUrl}/reservation/${reservationId}`,
    );
  }

  getMine(page = 0, size = 20): Observable<PageResponse<PaymentDTO>> {
    const params = new HttpParams()
      .set('page', String(page))
      .set('size', String(size));
    return this.http.get<PageResponse<PaymentDTO>>(`${this.apiUrl}/me`, {
      params,
    });
  }

  getAll(page = 0, size = 20): Observable<PageResponse<PaymentDTO>> {
    const params = new HttpParams()
      .set('page', String(page))
      .set('size', String(size));
    return this.http.get<PageResponse<PaymentDTO>>(this.apiUrl, { params });
  }
}
