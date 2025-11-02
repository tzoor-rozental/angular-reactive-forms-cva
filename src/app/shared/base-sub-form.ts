import { Directive, OnDestroy, inject, forwardRef } from '@angular/core';
import {
  ControlValueAccessor,
  FormGroup,
  NgControl,
  ValidationErrors,
  Validator,
  NG_VALIDATORS,
} from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';

/**
 * Abstract base class for sub-form components that implement ControlValueAccessor.
 * This class handles all the boilerplate logic for:
 * - ControlValueAccessor implementation
 * - Validation propagation via Validator interface
 * - Change detection
 * - Cleanup
 *
 * Child classes only need to:
 * 1. Define their form schema via createFormGroup()
 * 2. Call initializeForm() in ngOnInit
 * 3. Add NG_VALIDATORS provider in component metadata
 *
 * Per the article: DON'T provide NG_VALUE_ACCESSOR (causes circular dependency).
 * Instead we inject NgControl and set valueAccessor in constructor.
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
      // Manually register this component as a validator to avoid circular dependency with NG_VALIDATORS provider
      if (this.ngControl.control) {
        // Control already exists, add validator
        this.ngControl.control.addValidators((control) => this.validate());
      }
    }
  }

  /**
   * Returns the NG_VALIDATORS provider for child components to use.
   * Call this in the component's providers array.
   */
  protected static validatorProvider(componentClass: any) {
    return {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => componentClass),
      multi: true
    };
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

    // Subscribe to status changes to propagate validation state to parent
    this.form.statusChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        // Trigger validation update on parent control
        if (this.ngControl?.control) {
          this.ngControl.control.updateValueAndValidity({ emitEvent: true });
        }
      });

    // Register validator if control exists now (in case it didn't in constructor)
    if (this.ngControl?.control && !this.ngControl.control.hasValidator((control) => this.validate())) {
      this.ngControl.control.addValidators((control) => this.validate());
      this.ngControl.control.updateValueAndValidity({ emitEvent: false });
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
      this.form.reset(undefined, { emitEvent: false });
    }
  }

  registerOnChange(fn: (value: T | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    if (!this.form) return;
    isDisabled ? this.form.disable() : this.form.enable();
  }

  // Validator implementation
  validate(): ValidationErrors | null {
    return this.form?.invalid ? { subFormInvalid: true } : null;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
