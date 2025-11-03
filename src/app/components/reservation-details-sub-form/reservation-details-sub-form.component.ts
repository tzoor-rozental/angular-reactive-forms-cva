import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ReactiveFormsModule, FormControl, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { BaseSubForm } from '../../shared/base-sub-form';
import { DeliveryMethodSubFormComponent, DeliveryMethodFormValue } from '../delivery-method-sub-form/delivery-method-sub-form.component';
import { ReservationDateSubFormComponent, ReservationDateFormValue } from '../reservation-date-sub-form/reservation-date-sub-form.component';

export interface ReservationDetailsFormValue {
  deliveryMethod: DeliveryMethodFormValue;
  reservationDate: ReservationDateFormValue;
}

/**
 * Intermediary sub-form component that wraps other sub-forms.
 * This demonstrates arbitrary nesting - a sub-form can contain other sub-forms!
 *
 * Key insight: This component is BOTH:
 * - A sub-form (implements ControlValueAccessor) from the parent's perspective
 * - A parent form (contains child FormControls) from its children's perspective
 *
 * The BaseSubForm pattern handles all the complexity of bridging these two roles.
 */
@Component({
  selector: 'app-reservation-details-sub-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    DeliveryMethodSubFormComponent,
    ReservationDateSubFormComponent
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="reservation-details-container" [formGroup]="form">
      <h3 class="section-title">Reservation Details</h3>
      <div class="section-description">
        Choose how you'd like to receive your book and when you'll return it
      </div>

      <div class="sub-form-group">
        <app-delivery-method-sub-form formControlName="deliveryMethod" />
      </div>

      <div class="sub-form-group">
        <app-reservation-date-sub-form formControlName="reservationDate" />
      </div>
    </div>
  `,
  styles: [`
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
    }
  `]
})
export class ReservationDetailsSubFormComponent extends BaseSubForm<ReservationDetailsFormValue> {

  get deliveryMethodControl(): FormControl {
    return this.form.get('deliveryMethod') as FormControl;
  }

  get reservationDateControl(): FormControl {
    return this.form.get('reservationDate') as FormControl;
  }

  /**
   * Creates a FormGroup with child controls that will contain sub-forms.
   *
   * Important: We add Validators.required here so these controls are invalid
   * until the child sub-forms provide values. This ensures proper initialization
   * order - the parent form sees these as invalid immediately, rather than briefly
   * valid before child validators register.
   *
   * The child sub-forms will add their own additional validation via the Validator
   * interface, but this required validator ensures consistent behavior during initialization.
   */
  protected createFormGroup(): FormGroup {
    return new FormGroup({
      deliveryMethod: new FormControl(null, Validators.required),
      reservationDate: new FormControl(null, Validators.required)
    });
  }
}
