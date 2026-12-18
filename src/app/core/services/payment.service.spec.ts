import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { PaymentService } from './payment.service';

describe('PaymentService', () => {
  let service: PaymentService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [PaymentService],
    });
    service = TestBed.inject(PaymentService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('process sends Idempotency-Key header and omits amount', () => {
    service
      .process({ reservationId: 42, paymentMethod: 'CREDIT_CARD' }, 'key-123')
      .subscribe((res) => {
        expect(res.id).toBe('1');
      });

    const req = httpMock.expectOne((r) => r.url.endsWith('/api/payments/process'));
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('Idempotency-Key')).toBe('key-123');
    expect(req.request.body).toEqual({
      reservationId: 42,
      paymentMethod: 'CREDIT_CARD',
    });
    req.flush({
      id: '1',
      reservationId: '42',
      userKeycloakId: 'u1',
      amount: 100,
      currency: 'MAD',
      status: 'COMPLETED',
      paymentMethod: 'CREDIT_CARD',
      createdAt: '2026-12-08T10:00:00',
    });
  });

  it('getMine calls /api/payments/me with pagination params', () => {
    service.getMine(1, 10).subscribe((page) => {
      expect(page.content.length).toBe(0);
    });

    const req = httpMock.expectOne(
      (r) =>
        r.url.endsWith('/api/payments/me') &&
        r.params.get('page') === '1' &&
        r.params.get('size') === '10',
    );
    expect(req.request.method).toBe('GET');
    req.flush({ content: [], totalElements: 0, totalPages: 0, number: 1, size: 10 });
  });
});
