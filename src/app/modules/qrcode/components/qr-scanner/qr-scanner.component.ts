import { Component } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { QRCodeService } from '../../../../core/services/qrcode.service';
import { extractProblemDetailMessage } from '../../../../core/interceptors/http-error.interceptor';
import { QRCodeValidationResponse } from '../../../../models/qrcode.model';

@Component({
  selector: 'app-qr-scanner',
  templateUrl: './qr-scanner.component.html',
  styleUrls: ['./qr-scanner.component.css'],
})
export class QrScannerComponent {
  qrCode = '';
  result: QRCodeValidationResponse | null = null;
  loading = false;
  error: string | null = null;

  constructor(private qrcodeService: QRCodeService) {}

  verifyQR(): void {
    if (!this.qrCode.trim()) return;
    this.loading = true;
    this.error = null;
    this.result = null;

    this.qrcodeService.validate(this.qrCode.trim()).subscribe({
      next: (response) => {
        this.result = response;
        this.loading = false;
      },
      error: (err: HttpErrorResponse) => {
        this.error = extractProblemDetailMessage(err);
        this.loading = false;
      },
    });
  }

  confirmEntry(): void {
    if (!this.qrCode.trim()) return;
    this.loading = true;
    this.error = null;
    this.result = null;

    this.qrcodeService.scan({ qrCode: this.qrCode.trim() }).subscribe({
      next: (response) => {
        this.result = response;
        this.loading = false;
      },
      error: (err: HttpErrorResponse) => {
        this.error = extractProblemDetailMessage(err);
        this.loading = false;
      },
    });
  }
}
