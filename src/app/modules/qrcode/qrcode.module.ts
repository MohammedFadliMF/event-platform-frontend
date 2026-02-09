import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { QrcodeRoutingModule } from './qrcode-routing.module';
import { QrScannerComponent } from './components/qr-scanner/qr-scanner.component';
import { SharedModule } from '../../shared/shared.module';

@NgModule({
  declarations: [QrScannerComponent],
  imports: [SharedModule, QrcodeRoutingModule],
})
export class QrcodeModule {}
