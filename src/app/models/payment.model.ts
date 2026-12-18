export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
export type PaymentMethod = 'CREDIT_CARD' | 'PAYPAL' | 'BANK_TRANSFER';
export type ReservationSyncStatus =
  | 'NOT_REQUIRED'
  | 'PENDING_SYNC'
  | 'SYNCED'
  | 'PENDING_REFUND_SYNC'
  | 'REFUND_SYNCED';

export interface TransactionDTO {
  id: number;
  type: 'CHARGE' | 'REFUND';
  amount: number;
  status: 'SUCCESS' | 'FAILED';
  providerReference?: string;
  transactionDate: string;
  details?: string;
}

export interface PaymentDTO {
  id: string;
  reservationId: string;
  userKeycloakId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  paymentMethod: PaymentMethod;
  idempotencyKey?: string;
  reservationSyncStatus?: ReservationSyncStatus;
  paymentDate?: string;
  createdAt: string;
  updatedAt?: string;
  transactions?: TransactionDTO[];
}

export interface ProcessPaymentRequest {
  reservationId: number;
  paymentMethod: PaymentMethod;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}
