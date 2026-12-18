import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, ActivatedRoute } from '@angular/router';
import { ReservationService } from '../../../../core/services/reservation.service';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastService } from '../../../../core/services/toast.service';
import { ConfirmDialogService } from '../../../../core/services/confirm-dialog.service';
import { extractProblemDetailMessage } from '../../../../core/interceptors/http-error.interceptor';
import { ReservationDTO } from '../../../../models/reservation.model';

@Component({
  selector: 'app-reservation-list',
  templateUrl: './reservation-list.component.html',
  styleUrls: ['./reservation-list.component.css']
})
export class ReservationListComponent implements OnInit {
  reservations: ReservationDTO[] = [];
  filteredReservations: ReservationDTO[] = [];
  loading = true;
  filterEventId: string | null = null;

  constructor(
    private reservationService: ReservationService,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private toastService: ToastService,
    private confirmDialogService: ConfirmDialogService
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.filterEventId = params['eventId'] || null;
      this.loadReservations();
    });
  }

  loadReservations(): void {
    this.loading = true;
    const req$ =
      this.filterEventId && (this.authService.isOrganizer() || this.authService.isAdmin())
        ? this.reservationService.getByEvent(this.filterEventId)
        : this.reservationService.getMyReservations();

    req$.subscribe({
      next: (data) => {
        this.reservations = data;
        this.applyFilters();
        this.loading = false;
      },
      error: (err: HttpErrorResponse) => {
        this.toastService.showError(extractProblemDetailMessage(err));
        this.loading = false;
      }
    });
  }

  applyFilters(): void {
    if (this.filterEventId) {
      this.filteredReservations = this.reservations.filter(
        r => String(r.eventId) === String(this.filterEventId)
      );
    } else {
      this.filteredReservations = [...this.reservations];
    }
  }

  viewReservation(id: string): void {
    this.router.navigate(['/reservations', id]);
  }

  async cancelReservation(reservation: ReservationDTO): Promise<void> {
    const confirmed = await this.confirmDialogService.confirm({
      title: 'Cancel Reservation',
      message: 'Are you sure you want to cancel this reservation?',
      confirmLabel: 'Cancel Reservation',
      danger: true
    });
    if (!confirmed) return;

    this.reservationService.cancel(reservation.id).subscribe({
      next: () => {
        this.toastService.showSuccess('Reservation cancelled successfully');
        this.loadReservations();
      },
      error: (err: HttpErrorResponse) => {
        this.toastService.showError(extractProblemDetailMessage(err));
      }
    });
  }

  getStatusClass(status: string): string {
    const classes: Record<string, string> = {
      CONFIRMED: 'badge-success',
      PENDING: 'badge-warning',
      CANCELLED: 'badge-danger',
      EXPIRED: 'badge-danger'
    };
    return classes[status] || 'badge-info';
  }
}
