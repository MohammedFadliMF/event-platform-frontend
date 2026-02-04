export type EventStatus = 'DRAFT' | 'PUBLISHED' | 'CANCELLED';

export interface EventDTO {
  id: string;
  title: string;
  description: string;
  location: string;
  startDate: string;
  endDate: string;
  category: {
    id: string;
    name: string;
  };
  price: number;
  totalTickets: number;
  availableTickets: number;
  status: EventStatus;
  organizerId: string;
  createdAt: string;
}

export interface CreateEventRequest {
  title: string;
  description: string;
  location: string;
  startDate: string;
  endDate: string;
  categoryId: string;
  price: number;
  totalTickets: number;
  status: EventStatus;
}

export interface UpdateEventRequest {
  title: string;
  description: string;
  location: string;
  startDate: string;
  endDate: string;
  categoryId: string;
  price: number;
  totalTickets: number;
  status: EventStatus;
}

export interface EventSearchRequest {
  keyword?: string;
  categoryId?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: number;
  maxPrice?: number;
}
