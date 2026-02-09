import { Component } from '@angular/core';
import { QRCodeService } from '../../../../core/services/qrcode.service';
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

  validateQR(): void {
    if (!this.qrCode.trim()) return;

    this.loading = true;
    this.error = null;
    this.result = null;

    this.qrcodeService.scan({ qrCode: this.qrCode }).subscribe({
      next: (response) => {
        this.result = response;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to validate QR code';
        this.loading = false;
      },
    });
  }
}
