export interface TicketTypeDTO {
  id: number;
  eventId: number;
  name: string;
  description?: string;
  price: number;
  quota: number;
  sold: number;
  available: number;
  saleStart: string;
  saleEnd: string;
  minPerOrder: number;
  maxPerOrder: number;
  active: boolean;
}

export interface CreateTicketTypeRequest {
  name: string;
  description?: string;
  price: number;
  quota: number;
  saleStart: string;
  saleEnd: string;
  minPerOrder: number;
  maxPerOrder: number;
}

export interface UpdateTicketTypeRequest {
  name?: string;
  description?: string;
  price?: number;
  quota?: number;
  saleStart?: string;
  saleEnd?: string;
  minPerOrder?: number;
  maxPerOrder?: number;
  active?: boolean;
}
