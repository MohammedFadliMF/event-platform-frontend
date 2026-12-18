export type QRCodeStatus =
  | 'VALID'
  | 'ALREADY_USED'
  | 'INVALID'
  | 'EXPIRED'
  | 'NOT_CONFIRMED';

export interface QRCodeValidationRequest {
  qrCode: string;
}

export interface QRCodeValidationResponse {
  ticketId: string;
  eventId: string;
  status: QRCodeStatus;
  message?: string;
  ticketTypeName?: string;
  scannedAt?: string;
}
