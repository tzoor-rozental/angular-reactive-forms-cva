import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ReactiveFormsModule, FormControl, FormGroup, Validators, ValidatorFn, AbstractControl, ValidationErrors, NG_VALIDATORS } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { BaseSubForm } from '../../shared/base-sub-form';

export interface BookNameFormValue {
  bookName: string;
}

/**
 * Custom validator to reject whitespace-only inputs
 */
export function noWhitespaceValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }
    const isWhitespace = control.value.trim().length === 0;
    return isWhitespace ? { whitespace: true } : null;
  };
}

/**
 * Sub-form component for book name input.
 * Notice how clean this is - we only define the form schema!
 */
@Component({
  selector: 'app-book-name-sub-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="sub-form-container">
      <label class="form-label">
        Book Name
        <span class="required">*</span>
      </label>
      <input
        type="text"
        [formControl]="bookNameControl"
        class="form-input"
        placeholder="Enter book name"
      />
      <div class="error-message" *ngIf="bookNameControl.invalid && bookNameControl.dirty">
        <span *ngIf="bookNameControl.hasError('required')">
          Book name is required
        </span>
        <span *ngIf="bookNameControl.hasError('minlength')">
          Book name must be at least 3 characters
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
export class BookNameSubFormComponent extends BaseSubForm<BookNameFormValue> {

  get bookNameControl(): FormControl {
    return this.form.get('bookName') as FormControl;
  }

  /**
   * This is the ONLY method we need to implement!
   * We define our form schema here with all validations.
   *
   * Note: The initial value 'The Hobbit' will be used when form.reset() is called.
   * This demonstrates how initial values propagate through nested forms automatically.
   */
  protected createFormGroup(): FormGroup {
    return new FormGroup({
      bookName: new FormControl('The Hobbit', {
        validators: [
          Validators.required,
          Validators.minLength(3),
          noWhitespaceValidator()
        ],
        updateOn: 'change'
      })
    });
  }
}
