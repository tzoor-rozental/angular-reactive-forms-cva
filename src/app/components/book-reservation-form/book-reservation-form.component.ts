import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import {
  ReactiveFormsModule,
  FormControl,
  FormGroup,
  Validators,
  ValidatorFn,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { DatePipe } from '@angular/common';
import {
  ReservationDetailsSubFormComponent,
  ReservationDetailsFormValue,
} from '../reservation-details-sub-form/reservation-details-sub-form.component';

function noWhitespaceValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    return control.value.trim().length === 0 ? { whitespace: true } : null;
  };
}

export interface BookReservationFormValue {
  bookName: string;
  reservationDetails: ReservationDetailsFormValue;
}

// Parent form is completely ignorant of child schemas - children manage their own validation
@Component({
  selector: 'app-book-reservation-form',
  standalone: true,
  imports: [ReactiveFormsModule, DatePipe, ReservationDetailsSubFormComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="reservation-form-container">
      <h2 class="form-title">Book Reservation Form</h2>
      <p class="form-description">
        Reserve your favorite book by filling out the form below.
      </p>

      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="form">
        <div class="form-section">
          <label class="field-label">
            Book Name
            <span class="required">*</span>
            <input
              type="text"
              [formControl]="bookNameControl"
              class="field-input"
              placeholder="Enter book name"
            />
          </label>
          @if (bookNameControl.invalid && bookNameControl.dirty) {
          <div class="error-message">
            @if (bookNameControl.hasError('required')) {
            <span>Book name is required</span>
            } @if (bookNameControl.hasError('minlength')) {
            <span>Book name must be at least 3 characters</span>
            }
          </div>
          }
        </div>

        <div class="form-section">
          <app-reservation-details-sub-form
            formControlName="reservationDetails"
          />
        </div>

        <div class="form-actions">
          <button
            type="submit"
            [disabled]="form.invalid"
            class="btn btn-primary"
          >
            Reserve Book
          </button>
          <button type="button" (click)="onClear()" class="btn btn-secondary">
            Clear
          </button>
          <button
            type="button"
            (click)="onResetToDefaults()"
            class="btn btn-secondary"
          >
            Reset to Defaults
          </button>
        </div>

        <div class="form-status">
          <div class="status-item">
            <span class="status-label">Form Status:</span>
            <span
              class="status-value"
              [class.valid]="form.valid"
              [class.invalid]="form.invalid"
            >
              {{ form.valid ? 'Valid ✓' : 'Invalid ✗' }}
            </span>
          </div>
          <div class="status-item">
            <span class="status-label">Book Name Valid:</span>
            <span
              class="status-value"
              [class.valid]="bookNameControl.valid"
              [class.invalid]="bookNameControl.invalid"
            >
              {{ bookNameControl.valid ? 'Valid ✓' : 'Invalid ✗' }}
            </span>
          </div>
          <div class="status-item">
            <span class="status-label">Reservation Details Valid:</span>
            <span
              class="status-value"
              [class.valid]="reservationDetailsControl.valid"
              [class.invalid]="reservationDetailsControl.invalid"
            >
              {{ reservationDetailsControl.valid ? 'Valid ✓' : 'Invalid ✗' }}
            </span>
          </div>
        </div>
      </form>

      @if (submittedData(); as data) {
      <div class="submitted-data">
        <h3 class="submitted-title">Reservation Confirmed!</h3>
        <div class="data-display">
          <div class="data-item">
            <span class="data-label">Book Name:</span>
            <span class="data-value">{{ data.bookName }}</span>
          </div>
          <div class="data-item">
            <span class="data-label">Delivery Method:</span>
            <span class="data-value">
              {{
                data.reservationDetails.deliveryMethod === 'pickup'
                  ? 'Pick up from library'
                  : 'Receive via delivery'
              }}
            </span>
          </div>
          <div class="data-item">
            <span class="data-label">Return By:</span>
            <span class="data-value">{{
              data.reservationDetails.reservationDate | date
            }}</span>
          </div>
        </div>
        <div>{{ jsonData() }}</div>
      </div>
      }
    </div>
  `,
  styles: `
    .reservation-form-container {
      max-width: 600px;
      margin: 2rem auto;
      padding: 2rem;
      background: white;
      border-radius: 0.5rem;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    }

    .form-title {
      font-size: 1.5rem;
      font-weight: 700;
      color: #1f2937;
      margin-bottom: 0.5rem;
    }

    .form-description {
      color: #6b7280;
      font-size: 0.875rem;
      margin-bottom: 2rem;
    }

    .form {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .form-section {
      background: #f9fafb;
      padding: 1.25rem;
      border-radius: 0.375rem;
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

    .error-message {
      color: #dc2626;
      font-size: 0.75rem;
      margin-top: 0.25rem;
    }

    .form-actions {
      display: flex;
      gap: 1rem;
      margin-top: 1rem;
    }

    .btn {
      padding: 0.625rem 1.25rem;
      border-radius: 0.375rem;
      font-weight: 500;
      font-size: 0.875rem;
      cursor: pointer;
      transition: all 0.2s;
      border: none;
    }

    .btn-primary {
      background: #3b82f6;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background: #2563eb;
    }

    .btn-primary:disabled {
      background: #9ca3af;
      cursor: not-allowed;
    }

    .btn-secondary {
      background: #e5e7eb;
      color: #374151;
    }

    .btn-secondary:hover {
      background: #d1d5db;
    }

    .form-status {
      margin-top: 1.5rem;
      padding: 1rem;
      background: #f3f4f6;
      border-radius: 0.375rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .status-item {
      display: flex;
      justify-content: space-between;
      font-size: 0.875rem;
    }

    .status-label {
      color: #6b7280;
      font-weight: 500;
    }

    .status-value {
      font-weight: 600;
    }

    .status-value.valid {
      color: #10b981;
    }

    .status-value.invalid {
      color: #ef4444;
    }

    .submitted-data {
      margin-top: 2rem;
      padding: 1.5rem;
      background: #ecfdf5;
      border: 2px solid #10b981;
      border-radius: 0.5rem;
    }

    .submitted-title {
      color: #047857;
      font-size: 1.25rem;
      font-weight: 600;
      margin-bottom: 1rem;
    }

    .data-display {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .data-item {
      display: flex;
      justify-content: space-between;
    }

    .data-label {
      color: #065f46;
      font-weight: 500;
    }

    .data-value {
      color: #047857;
      font-weight: 600;
    }
  `,
})
export class BookReservationFormComponent {
  private bookNameDefaultValue = 'The Hobbit';

  bookNameControl = new FormControl(this.bookNameDefaultValue, {
    validators: [
      Validators.required,
      Validators.minLength(3),
      noWhitespaceValidator(),
    ],
    updateOn: 'change',
  });

  form = new FormGroup({
    bookName: this.bookNameControl,
    reservationDetails: new FormControl(null),
  });

  submittedData = signal<BookReservationFormValue | null>(null);
  jsonData = signal<string | null>(null);

  get reservationDetailsControl() {
    return this.form.get('reservationDetails') as FormControl;
  }

  onSubmit() {
    if (this.form.valid) {
      this.submittedData.set(this.form.value as BookReservationFormValue);
      console.log('Form submitted:', this.form.value);
      this.jsonData.set(JSON.stringify(this.submittedData()));
    }
  }

  onClear() {
    this.form.reset();
    this.submittedData.set(null);
  }

  // Restore form defaults
  onResetToDefaults() {
    this.bookNameControl.setValue(this.bookNameDefaultValue);
    this.reservationDetailsControl.setValue(undefined);
    this.submittedData.set(null);
  }
}
