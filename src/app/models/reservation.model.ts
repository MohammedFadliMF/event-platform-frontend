export type TicketStatus = 'AVAILABLE' | 'RESERVED' | 'USED';
export type ReservationStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED';

export interface TicketDTO {
  id: string;
  eventId: string;
  seatNumber: string;
  price: number;
  qrCode: string;
  status: TicketStatus;
}

export interface ReservationDTO {
  id: string;
  userId: string;
  eventId: string;
  tickets: TicketDTO[];
  status: ReservationStatus;
  totalAmount: number;
  createdAt: string;
}

export interface CreateReservationRequest {
  eventId: string;
  ticketCount: number;
}
