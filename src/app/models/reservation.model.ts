export type TicketStatus =
  | 'RESERVED'
  | 'SOLD'
  | 'USED'
  | 'CANCELLED'
  | 'EXPIRED'
  | 'REFUNDED';
export type TicketType = 'STANDARD' | 'VIP' | 'EARLY_BIRD';
export type ReservationStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'EXPIRED';

export interface TicketDTO {
  id: string;
  eventId: string;
  ticketTypeId?: number;
  ticketTypeName?: string;
  pricePaid?: number;
  price?: number;
  seatNumber?: string;
  type?: TicketType;
  ticketCode?: string;
  qrCode?: string;
  status: TicketStatus;
}

export interface ReservationDTO {
  id: string;
  userKeycloakId?: string;
  userId?: string;
  eventId: string;
  tickets: TicketDTO[];
  status: ReservationStatus;
  quantity?: number;
  totalAmount: number;
  expiryDate?: string;
  createdAt: string;
}

export interface ReservationItemRequest {
  ticketTypeId: number;
  quantity: number;
}

export interface CreateReservationRequest {
  eventId: number;
  items: ReservationItemRequest[];
}
