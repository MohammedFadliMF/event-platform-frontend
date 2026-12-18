import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastMessage {
  id: number;
  type: ToastType;
  message: string;
}

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  private nextId = 1;
  private toastsSubject = new BehaviorSubject<ToastMessage[]>([]);
  readonly toasts$ = this.toastsSubject.asObservable();

  showSuccess(message: string, durationMs = 4000): void {
    this.add('success', message, durationMs);
  }

  showError(message: string, durationMs = 6000): void {
    this.add('error', message, durationMs);
  }

  showInfo(message: string, durationMs = 4000): void {
    this.add('info', message, durationMs);
  }

  showWarning(message: string, durationMs = 5000): void {
    this.add('warning', message, durationMs);
  }

  dismiss(id: number): void {
    this.toastsSubject.next(this.toastsSubject.value.filter((t) => t.id !== id));
  }

  private add(type: ToastType, message: string, durationMs: number): void {
    const id = this.nextId++;
    const toast: ToastMessage = { id, type, message };
    this.toastsSubject.next([...this.toastsSubject.value, toast]);
    if (durationMs > 0) {
      setTimeout(() => this.dismiss(id), durationMs);
    }
  }
}
