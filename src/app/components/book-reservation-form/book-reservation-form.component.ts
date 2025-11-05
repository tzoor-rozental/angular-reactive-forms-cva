import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ReactiveFormsModule, FormControl, FormGroup } from '@angular/forms';
import { CommonModule } from '@angular/common';
import {
  BookNameSubFormComponent,
  BookNameFormValue,
} from '../book-name-sub-form/book-name-sub-form.component';
import {
  ReservationDetailsSubFormComponent,
  ReservationDetailsFormValue,
} from '../reservation-details-sub-form/reservation-details-sub-form.component';

export interface BookReservationFormValue {
  bookName: BookNameFormValue;
  reservationDetails: ReservationDetailsFormValue;
}

/**
 * Parent form component that aggregates sub-forms.
 * Notice how the parent is completely ignorant of the child form schemas!
 *
 * The parent only knows:
 * - Which sub-form components to use
 * - How to structure them in the UI
 *
 * The parent does NOT know:
 * - What fields are in each sub-form
 * - What validations are applied
 * - The internal structure of sub-forms
 *
 * Yet validation propagates perfectly from children to parent!
 */
@Component({
  selector: 'app-book-reservation-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    BookNameSubFormComponent,
    ReservationDetailsSubFormComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="reservation-form-container">
      <h2 class="form-title">Book Reservation Form</h2>
      <p class="form-description">
        Reserve your favorite book by filling out the form below.
      </p>

      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="form">
        <!-- Book Name Sub-Form -->
        <div class="form-section">
          <app-book-name-sub-form formControlName="bookName" />
        </div>

        <!-- Reservation Details Sub-Form (demonstrates nesting!) -->
        <div class="form-section">
          <app-reservation-details-sub-form
            formControlName="reservationDetails"
          />
        </div>

        <!-- Form Actions -->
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
          <button type="button" (click)="onResetToDefaults()" class="btn btn-secondary">
            Reset to Defaults
          </button>
        </div>

        <!-- Form Status Display -->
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

      <!-- Submitted Data Display -->
      <div *ngIf="submittedData" class="submitted-data">
        <h3 class="submitted-title">Reservation Confirmed!</h3>
        <div class="data-display">
          <div class="data-item">
            <span class="data-label">Book Name:</span>
            <span class="data-value">{{
              submittedData.bookName.bookName
            }}</span>
          </div>
          <div class="data-item">
            <span class="data-label">Delivery Method:</span>
            <span class="data-value">{{
              submittedData.reservationDetails.deliveryMethod.deliveryMethod ===
              'pickup'
                ? 'Pick up from library'
                : 'Receive via delivery'
            }}</span>
          </div>
          <div class="data-item">
            <span class="data-label">Return By:</span>
            <span class="data-value">{{
              submittedData.reservationDetails.reservationDate.endDate | date
            }}</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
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
  ],
})
export class BookReservationFormComponent implements OnInit {
  form!: FormGroup;
  submittedData: BookReservationFormValue | null = null;

  get bookNameControl(): FormControl {
    return this.form.get('bookName') as FormControl;
  }

  get reservationDetailsControl(): FormControl {
    return this.form.get('reservationDetails') as FormControl;
  }

  ngOnInit(): void {
    // Parent form is completely ignorant of child schemas!
    // Children manage their own validation via ControlValueAccessor + Validator
    // Notice: reservationDetails is itself a sub-form that contains other sub-forms!
    //
    // Note: We initialize with null, but children will emit their default values
    // during their ngOnInit, so the form will populate with valid defaults automatically
    this.form = new FormGroup({
      bookName: new FormControl(null),
      reservationDetails: new FormControl(null),
    });
  }

  onSubmit(): void {
    if (this.form.valid) {
      this.submittedData = this.form.value;
      console.log('Form submitted:', this.submittedData);
    }
  }

  onClear(): void {
    this.form.reset();
    this.submittedData = null;
  }

  onResetToDefaults(): void {
    // Reset each control to its default value by setting to undefined
    // This triggers writeValue(undefined) in the child components,
    // which tells them to restore their default values
    this.bookNameControl.setValue(undefined);
    this.reservationDetailsControl.setValue(undefined);
    this.submittedData = null;
  }
}
