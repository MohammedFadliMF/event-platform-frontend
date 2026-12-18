import { Component } from '@angular/core';
import { ConfirmDialogService } from '../../../core/services/confirm-dialog.service';

@Component({
  selector: 'app-confirm-dialog',
  template: `
    <div class="confirm-backdrop" *ngIf="(confirmDialogService.state$ | async) as state">
      <div class="confirm-modal" role="dialog" aria-modal="true">
        <h3 class="confirm-title">{{ state.title }}</h3>
        <p class="confirm-message">{{ state.message }}</p>
        <div class="confirm-actions">
          <button
            type="button"
            class="btn btn-secondary"
            (click)="confirmDialogService.respond(false)"
          >
            {{ state.cancelLabel }}
          </button>
          <button
            type="button"
            class="btn"
            [ngClass]="state.danger ? 'btn-danger' : 'btn-primary'"
            (click)="confirmDialogService.respond(true)"
          >
            {{ state.confirmLabel }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .confirm-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.55);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 2100;
      }
      .confirm-modal {
        background: #fff;
        border-radius: 0.75rem;
        padding: 1.5rem;
        width: min(420px, 92vw);
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
      }
      .confirm-title {
        margin: 0 0 0.5rem;
        font-size: 1.125rem;
        font-weight: 600;
      }
      .confirm-message {
        margin: 0 0 1.25rem;
        color: #475569;
      }
      .confirm-actions {
        display: flex;
        justify-content: flex-end;
        gap: 0.75rem;
      }
    `,
  ],
})
export class ConfirmDialogComponent {
  constructor(public confirmDialogService: ConfirmDialogService) {}
}
