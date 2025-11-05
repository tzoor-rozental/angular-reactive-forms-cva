import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ReactiveFormsModule, FormControl, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { BaseSubForm } from '../../shared/base-sub-form';

export type DeliveryMethodType = 'pickup' | 'delivery';

export interface DeliveryMethodFormValue {
  deliveryMethod: DeliveryMethodType;
}

/**
 * Leaf-level sub-form component for delivery method selection.
 * This demonstrates that our pattern works for simple radio button groups.
 */
@Component({
  selector: 'app-delivery-method-sub-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="sub-form-container">
      <label class="form-label">
        Delivery Method
        <span class="required">*</span>
      </label>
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
      <div class="error-message" *ngIf="deliveryMethodControl.invalid && deliveryMethodControl.dirty">
        <span *ngIf="deliveryMethodControl.hasError('required')">
          Please select a delivery method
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
  `]
})
export class DeliveryMethodSubFormComponent extends BaseSubForm<DeliveryMethodFormValue> {

  get deliveryMethodControl(): FormControl {
    return this.form.get('deliveryMethod') as FormControl;
  }

  /**
   * Define the form schema with initial value.
   * Initial value 'pickup' will be restored when form.reset() is called.
   */
  protected createFormGroup(): FormGroup {
    return new FormGroup({
      deliveryMethod: new FormControl<DeliveryMethodType>('pickup', {
        validators: [Validators.required],
        updateOn: 'change'
      })
    });
  }
}
