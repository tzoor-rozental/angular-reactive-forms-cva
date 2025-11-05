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

export interface BookNameFormValue {
  bookName: string;
}

export function noWhitespaceValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    return control.value.trim().length === 0 ? { whitespace: true } : null;
  };
}

@Component({
  selector: 'app-book-name-sub-form',
  standalone: true,
  imports: [ReactiveFormsModule],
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
export class BookNameSubFormComponent extends BaseSubForm<BookNameFormValue> {
  get bookNameControl() {
    return this.form.get('bookName') as FormControl;
  }

  protected createFormGroup() {
    return new FormGroup({
      bookName: new FormControl('The Hobbit', {
        validators: [
          Validators.required,
          Validators.minLength(3),
          noWhitespaceValidator(),
        ],
        updateOn: 'change',
      }),
    });
  }
}
