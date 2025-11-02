import { Directive, OnDestroy, inject } from '@angular/core';
import {
  ControlValueAccessor,
  FormGroup,
  NgControl,
  ValidationErrors,
  Validator,
} from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';

/**
 * Abstract base class for sub-form components that implement ControlValueAccessor.
 * This class handles all the boilerplate logic for:
 * - ControlValueAccessor implementation
 * - Validation propagation
 * - Change detection
 * - Cleanup
 *
 * Child classes only need to:
 * 1. Call super() in constructor
 * 2. Define their form schema via createFormGroup()
 */
@Directive()
export abstract class BaseSubForm<T = any>
  implements ControlValueAccessor, Validator, OnDestroy
{
  protected ngControl = inject(NgControl, { self: true, optional: true });
  protected destroy$ = new Subject<void>();

  public form!: FormGroup;

  private onChange: (value: T | null) => void = () => {};
  private onTouched: () => void = () => {};

  constructor() {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
    }
  }

  /**
   * Child classes must implement this method to define their form schema.
   * This is the ONLY method child classes need to implement.
   */
  protected abstract createFormGroup(): FormGroup;

  /**
   * Initializes the form. Call this in ngOnInit of child classes.
   */
  protected initializeForm(): void {
    this.form = this.createFormGroup();

    // Subscribe to value changes and propagate to parent
    this.form.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe((value) => {
        this.onChange(value);
        this.onTouched();
      });

    // Subscribe to status changes for validation propagation
    this.form.statusChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.propagateValidationState();
      });

    // Set initial validation state
    this.propagateValidationState();
  }

  private propagateValidationState(): void {
    if (this.ngControl?.control) {
      if (this.form.invalid) {
        this.ngControl.control.setErrors({ subFormInvalid: true });
      } else {
        this.ngControl.control.setErrors(null);
      }
    }
  }

  // ControlValueAccessor implementation
  writeValue(value: T | null): void {
    if (!this.form) {
      return;
    }

    if (value) {
      this.form.patchValue(value, { emitEvent: false });
    } else {
      // Reset the internal form
      this.form.reset(undefined, { onlySelf: false, emitEvent: true });
      // Re-propagate validation state in next microtask
      // This ensures parent's reset() completes before we set errors
      Promise.resolve().then(() => {
        this.propagateValidationState();
      });
    }
  }

  registerOnChange(fn: (value: T | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    if (!this.form) {
      return;
    }

    if (isDisabled) {
      this.form.disable();
    } else {
      this.form.enable();
    }
  }

  // Validator implementation
  validate(): ValidationErrors | null {
    if (!this.form) {
      return null;
    }

    return this.form.valid ? null : { subFormInvalid: true };
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
