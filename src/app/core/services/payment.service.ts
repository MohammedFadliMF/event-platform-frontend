import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PaymentDTO, ProcessPaymentRequest } from '../../models/payment.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class PaymentService {
  private apiUrl = `${environment.apiUrl}${environment.services.paymentService}/api/payments`;

  constructor(private http: HttpClient) {}

  process(request: ProcessPaymentRequest): Observable<PaymentDTO> {
    return this.http.post<PaymentDTO>(`${this.apiUrl}/process`, request);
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

  getAll(): Observable<PaymentDTO[]> {
    return this.http.get<PaymentDTO[]>(this.apiUrl);
  }
}
