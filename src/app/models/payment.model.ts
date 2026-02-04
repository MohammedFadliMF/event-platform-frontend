export type PaymentStatus = 'PAID' | 'FAILED' | 'REFUNDED';
export type PaymentMethod = 'CARD' | 'PAYPAL' | 'CASH';

export interface PaymentDTO {
  id: string;
  reservationId: string;
  userId: string;
  amount: number;
  status: PaymentStatus;
  paymentMethod: PaymentMethod;
  createdAt: string;
}

export interface ProcessPaymentRequest {
  reservationId: string;
  paymentMethod: PaymentMethod;
}
