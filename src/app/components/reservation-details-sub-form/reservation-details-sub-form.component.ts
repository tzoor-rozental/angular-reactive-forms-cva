import { Component, ChangeDetectionStrategy } from '@angular/core';
import {
  ReactiveFormsModule,
  FormControl,
  FormGroup,
  Validators,
  ValidatorFn,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { BaseSubForm } from '../../shared/base-sub-form';

export type DeliveryMethodType = 'pickup' | 'delivery';

export function futureDateValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;

    const selectedDate = new Date(control.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return selectedDate >= today ? null : { pastDate: true };
  };
}

export interface ReservationDetailsFormValue {
  deliveryMethod: DeliveryMethodType;
  reservationDate: string;
}

// Intermediary sub-form demonstrating arbitrary nesting - acts as both CVA child and form parent
@Component({
  selector: 'app-reservation-details-sub-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="reservation-details-container" [formGroup]="form">
      <h3 class="section-title">Reservation Details</h3>
      <div class="section-description">
        Choose how you'd like to receive your book and when you'll return it
      </div>

      <div class="sub-form-group">
        <div class="field-label">
          Delivery Method
          <span class="required">*</span>
        </div>
        <div class="radio-group">
          <label class="radio-option">
            <input
              type="radio"
              [formControl]="deliveryMethodControl"
              value="pickup"
              class="radio-input"
            />
            <span class="radio-label">Pick up from library</span>
          </label>
          <label class="radio-option">
            <input
              type="radio"
              [formControl]="deliveryMethodControl"
              value="delivery"
              class="radio-input"
            />
            <span class="radio-label">Receive via delivery</span>
          </label>
        </div>
        @if (deliveryMethodControl.invalid && deliveryMethodControl.dirty) {
        <div class="error-message">
          @if (deliveryMethodControl.hasError('required')) {
          <span>Please select a delivery method</span>
          }
        </div>
        }
      </div>

      <div class="sub-form-group">
        <label class="field-label">
          Reservation End Date
          <span class="required">*</span>
          <input
            type="date"
            [formControl]="reservationDateControl"
            class="field-input"
          />
        </label>
        @if (reservationDateControl.invalid && reservationDateControl.dirty) {
        <div class="error-message">
          @if (reservationDateControl.hasError('required')) {
          <span>Reservation end date is required</span>
          } @if (reservationDateControl.hasError('pastDate')) {
          <span>Reservation end date must be today or in the future</span>
          }
        </div>
        }
      </div>
    </div>
  `,
  styles: `
    .reservation-details-container {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .section-title {
      font-size: 1rem;
      font-weight: 600;
      color: #1f2937;
      margin: 0;
    }

    .section-description {
      font-size: 0.813rem;
      color: #6b7280;
      margin-top: -0.5rem;
    }

    .sub-form-group {
      padding: 0.75rem;
      background: white;
      border-radius: 0.25rem;
      border: 1px solid #e5e7eb;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .field-label {
      font-weight: 500;
      color: #374151;
      font-size: 0.875rem;
    }

    .required {
      color: #dc2626;
    }

    .field-input {
      padding: 0.625rem;
      border: 1px solid #d1d5db;
      border-radius: 0.375rem;
      font-size: 0.875rem;
      transition: all 0.2s;
    }

    .field-input:focus {
      outline: none;
      border-color: #3b82f6;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }

    .field-input.ng-invalid.ng-dirty {
      border-color: #dc2626;
    }

    .radio-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      margin-top: 0.25rem;
    }

    .radio-option {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      cursor: pointer;
      padding: 0.5rem;
      border-radius: 0.25rem;
      transition: background-color 0.2s;
    }

    .radio-option:hover {
      background-color: #f3f4f6;
    }

    .radio-input {
      cursor: pointer;
      width: 1rem;
      height: 1rem;
    }

    .radio-label {
      font-size: 0.875rem;
      color: #374151;
    }

    .error-message {
      color: #dc2626;
      font-size: 0.75rem;
      margin-top: 0.25rem;
    }
  `,
})
export class ReservationDetailsSubFormComponent extends BaseSubForm<ReservationDetailsFormValue> {
  private getInitialDate(): string {
    const initialDate = new Date();
    initialDate.setDate(initialDate.getDate() + 7);
    return initialDate.toISOString().split('T')[0];
  }

  deliveryMethodControl = new FormControl<DeliveryMethodType>('pickup', {
    validators: [Validators.required],
    updateOn: 'change',
  });

  reservationDateControl = new FormControl(this.getInitialDate(), {
    validators: [Validators.required, futureDateValidator()],
    updateOn: 'change',
  });

  protected createFormGroup() {
    return new FormGroup({
      deliveryMethod: this.deliveryMethodControl,
      reservationDate: this.reservationDateControl,
    });
  }
}
