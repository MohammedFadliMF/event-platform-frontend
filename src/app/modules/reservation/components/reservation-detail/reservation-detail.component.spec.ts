import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ReservationDetailComponent } from './reservation-detail.component';
import { ReservationService } from '../../../../core/services/reservation.service';
import { PaymentService } from '../../../../core/services/payment.service';
import { ToastService } from '../../../../core/services/toast.service';
import { ConfirmDialogService } from '../../../../core/services/confirm-dialog.service';

describe('ReservationDetailComponent', () => {
  let fixture: ComponentFixture<ReservationDetailComponent>;
  let reservationServiceSpy: jasmine.SpyObj<ReservationService>;
  let paymentServiceSpy: jasmine.SpyObj<PaymentService>;

  beforeEach(async () => {
    reservationServiceSpy = jasmine.createSpyObj('ReservationService', ['getById', 'cancel']);
    paymentServiceSpy = jasmine.createSpyObj('PaymentService', ['getByReservation']);

    await TestBed.configureTestingModule({
      declarations: [ReservationDetailComponent],
      providers: [
        { provide: ReservationService, useValue: reservationServiceSpy },
        { provide: PaymentService, useValue: paymentServiceSpy },
        { provide: ToastService, useValue: jasmine.createSpyObj('ToastService', ['showSuccess', 'showError']) },
        { provide: ConfirmDialogService, useValue: jasmine.createSpyObj('ConfirmDialogService', ['confirm']) },
        { provide: Router, useValue: jasmine.createSpyObj('Router', ['navigate']) },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => '1' } } },
        },
      ],
    }).compileComponents();
  });

  it('shows Retry Payment and failure alert when payment is FAILED, not Payment completed', () => {
    reservationServiceSpy.getById.and.returnValue(
      of({
        id: '1',
        userKeycloakId: 'user-1',
        eventId: '10',
        tickets: [],
        status: 'PENDING',
        totalAmount: 100,
        createdAt: '2026-12-08T10:00:00',
      }),
    );
    paymentServiceSpy.getByReservation.and.returnValue(
      of({
        id: '9',
        reservationId: '1',
        userKeycloakId: 'user-1',
        amount: 100,
        currency: 'MAD',
        status: 'FAILED',
        paymentMethod: 'CREDIT_CARD',
        createdAt: '2026-12-08T10:01:00',
      }),
    );

    fixture = TestBed.createComponent(ReservationDetailComponent);
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent || '';
    expect(text).toContain('Retry Payment');
    expect(text).not.toContain('Payment completed');
  });

  it('hides Cancel Reservation when reservation is EXPIRED', () => {
    reservationServiceSpy.getById.and.returnValue(
      of({
        id: '2',
        userKeycloakId: 'user-1',
        eventId: '10',
        tickets: [],
        status: 'EXPIRED',
        totalAmount: 100,
        createdAt: '2026-12-08T10:00:00',
      }),
    );
    paymentServiceSpy.getByReservation.and.returnValue(throwError(() => new Error('404')));

    fixture = TestBed.createComponent(ReservationDetailComponent);
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent || '';
    expect(text).not.toContain('Cancel Reservation');
    expect(text).toContain('This reservation has expired');
  });
});
