import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  QRCodeValidationRequest,
  QRCodeValidationResponse,
} from '../../models/qrcode.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class QRCodeService {
  private apiUrl = `${environment.apiUrl}${environment.services.ticketService}/api/qr`;

  constructor(private http: HttpClient) {}

  validate(qrCode: string): Observable<QRCodeValidationResponse> {
    const params = new HttpParams().set('qrCode', qrCode);
    return this.http.get<QRCodeValidationResponse>(`${this.apiUrl}/validate`, {
      params,
    });
  }

  scan(request: QRCodeValidationRequest): Observable<QRCodeValidationResponse> {
    const params = new HttpParams().set('qrCode', request.qrCode);
    return this.http.post<QRCodeValidationResponse>(`${this.apiUrl}/scan`, null, {
      params,
    });
  }
}
