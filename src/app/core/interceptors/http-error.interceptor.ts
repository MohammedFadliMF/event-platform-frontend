import { Injectable } from '@angular/core';
import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Router } from '@angular/router';
import { KeycloakService } from 'keycloak-angular';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ToastService } from '../services/toast.service';

export function extractProblemDetailMessage(err: HttpErrorResponse): string {
  const body = err.error;
  if (body && typeof body === 'object') {
    if (typeof body.detail === 'string' && body.detail.trim()) {
      return body.detail;
    }
    if (typeof body.message === 'string' && body.message.trim()) {
      return body.message;
    }
    if (typeof body.title === 'string' && body.title.trim()) {
      return body.title;
    }
  }
  if (typeof body === 'string' && body.trim()) {
    return body;
  }
  return err.message || 'An unexpected error occurred';
}

@Injectable()
export class HttpErrorInterceptor implements HttpInterceptor {
  constructor(
    private router: Router,
    private keycloakService: KeycloakService,
    private toastService: ToastService,
  ) {}

  intercept(
    req: HttpRequest<unknown>,
    next: HttpHandler,
  ): Observable<HttpEvent<unknown>> {
    return next.handle(req).pipe(
      catchError((err: HttpErrorResponse) => {
        if (err.status === 401) {
          this.keycloakService.login();
        } else if (err.status === 403) {
          this.toastService.showError('You are not authorized to perform this action.');
          this.router.navigate(['/unauthorized']);
        } else if (err.status >= 500 || err.status === 0) {
          const msg =
            err.status === 0
              ? 'Network error: unable to reach the server.'
              : extractProblemDetailMessage(err);
          this.toastService.showError(msg);
        }
        return throwError(() => err);
      }),
    );
  }
}
