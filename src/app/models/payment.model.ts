export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
export type PaymentMethod = 'CREDIT_CARD' | 'PAYPAL' | 'BANK_TRANSFER';

export interface PaymentDTO {
  id: string;
  reservationId: string;
  userId?: string;
  amount: number;
  status: PaymentStatus;
  paymentMethod: PaymentMethod;
  paymentDate?: string;
  createdAt: string;
}

export interface ProcessPaymentRequest {
  reservationId: number;
  amount: number;
  paymentMethod: PaymentMethod;
}
