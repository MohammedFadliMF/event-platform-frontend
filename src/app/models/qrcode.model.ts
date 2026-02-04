export type QRCodeStatus = 'VALID' | 'ALREADY_USED' | 'INVALID';

export interface QRCodeValidationRequest {
  qrCode: string;
}

export interface QRCodeValidationResponse {
  ticketId: string;
  eventId: string;
  status: QRCodeStatus;
}
