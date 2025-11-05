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

export interface ReservationDateFormValue {
  endDate: string;
}

export function futureDateValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;

    const selectedDate = new Date(control.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return selectedDate >= today ? null : { pastDate: true };
  };
}

@Component({
  selector: 'app-reservation-date-sub-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="sub-form-container">
      <label class="form-label">
        Reservation End Date
        <span class="required">*</span>
      </label>
      <input type="date" [formControl]="endDateControl" class="form-input" />
      @if (endDateControl.invalid && endDateControl.dirty) {
      <div class="error-message">
        @if (endDateControl.hasError('required')) {
        <span>Reservation end date is required</span>
        } @if (endDateControl.hasError('pastDate')) {
        <span>Reservation end date must be today or in the future</span>
        }
      </div>
      }
    </div>
  `,
  styles: `
    .sub-form-container {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .form-label {
      font-weight: 500;
      color: #374151;
      font-size: 0.875rem;
    }

    .required {
      color: #dc2626;
    }

    .form-input {
      padding: 0.625rem;
      border: 1px solid #d1d5db;
      border-radius: 0.375rem;
      font-size: 0.875rem;
      transition: all 0.2s;
    }

    .form-input:focus {
      outline: none;
      border-color: #3b82f6;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }

    .form-input.ng-invalid.ng-dirty {
      border-color: #dc2626;
    }

    .error-message {
      color: #dc2626;
      font-size: 0.75rem;
      margin-top: 0.25rem;
    }
  `,
})
export class ReservationDateSubFormComponent extends BaseSubForm<ReservationDateFormValue> {
  get endDateControl() {
    return this.form.get('endDate') as FormControl;
  }

  protected createFormGroup() {
    const initialDate = new Date();
    initialDate.setDate(initialDate.getDate() + 7);
    const initialDateString = initialDate.toISOString().split('T')[0];

    return new FormGroup({
      endDate: new FormControl(initialDateString, {
        validators: [Validators.required, futureDateValidator()],
        updateOn: 'change',
      }),
    });
  }
}
