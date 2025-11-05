import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ReactiveFormsModule, FormControl, FormGroup, Validators, ValidatorFn, AbstractControl, ValidationErrors, NG_VALIDATORS } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { BaseSubForm } from '../../shared/base-sub-form';

export interface ReservationDateFormValue {
  endDate: string;
}

/**
 * Custom validator to ensure the date is in the future
 */
export function futureDateValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }

    const selectedDate = new Date(control.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return selectedDate >= today ? null : { pastDate: true };
  };
}

/**
 * Sub-form component for reservation end date input.
 * Again, notice how clean this is - we only define the form schema!
 */
@Component({
  selector: 'app-reservation-date-sub-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="sub-form-container">
      <label class="form-label">
        Reservation End Date
        <span class="required">*</span>
      </label>
      <input
        type="date"
        [formControl]="endDateControl"
        class="form-input"
      />
      <div class="error-message" *ngIf="endDateControl.invalid && endDateControl.dirty">
        <span *ngIf="endDateControl.hasError('required')">
          Reservation end date is required
        </span>
        <span *ngIf="endDateControl.hasError('pastDate')">
          Reservation end date must be today or in the future
        </span>
      </div>
    </div>
  `,
  styles: [`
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
  `]
})
export class ReservationDateSubFormComponent extends BaseSubForm<ReservationDateFormValue> {

  get endDateControl(): FormControl {
    return this.form.get('endDate') as FormControl;
  }

  /**
   * This is the ONLY method we need to implement!
   * We define our form schema here with all validations.
   *
   * Note: Initial value is set to 7 days from today.
   * This will be restored when form.reset() is called.
   */
  protected createFormGroup(): FormGroup {
    // Calculate initial date (7 days from today)
    const initialDate = new Date();
    initialDate.setDate(initialDate.getDate() + 7);
    const initialDateString = initialDate.toISOString().split('T')[0];

    return new FormGroup({
      endDate: new FormControl(initialDateString, {
        validators: [
          Validators.required,
          futureDateValidator()
        ],
        updateOn: 'change'
      })
    });
  }
}
