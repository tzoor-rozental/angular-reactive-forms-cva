import { Directive, OnInit, OnDestroy, inject } from '@angular/core';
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
 *
 * This class handles all the boilerplate for:
 * - ControlValueAccessor implementation (writeValue, registerOnChange, etc.)
 * - Validation propagation via Validator interface
 * - Automatic initialization via Angular lifecycle hooks
 * - Cleanup on component destroy
 *
 * Child classes only need to:
 * 1. Extend BaseSubForm<YourFormType>
 * 2. Implement createFormGroup() to define the form schema
 *
 * That's it! No manual initialization calls needed.
 *
 * Key implementation details:
 * - We inject NgControl and manually set valueAccessor in constructor
 *   (avoids circular dependency that would occur with NG_VALUE_ACCESSOR provider)
 * - We manually register validators in ngOnInit
 *   (avoids circular dependency that would occur with NG_VALIDATORS provider)
 * - Form is automatically initialized in ngOnInit (standard Angular lifecycle)
 * - Early writeValue() calls (before ngOnInit) are buffered and applied after initialization
 */
@Directive()
export abstract class BaseSubForm<T>
  implements ControlValueAccessor, Validator, OnInit, OnDestroy
{
  protected ngControl = inject(NgControl, { self: true, optional: true });
  protected destroy$ = new Subject<void>();

  public form!: FormGroup;
  private initialValue: T | null = null;

  private onChange: (value: T | null) => void = () => {};
  private onTouched: () => void = () => {};

  constructor() {
    if (this.ngControl) {
      // Manually set valueAccessor to avoid circular dependency with NG_VALUE_ACCESSOR provider
      this.ngControl.valueAccessor = this;
    }
  }

  /**
   * Child classes implement this to define their form schema.
   * This is the ONLY method child classes need to implement.
   */
  protected abstract createFormGroup(): FormGroup;

  /**
   * Automatically initializes the form using Angular's lifecycle.
   * Child classes don't need to override this unless they have custom initialization logic.
   * If overriding, call super.ngOnInit() first.
   */
  ngOnInit(): void {
    // Create the form from child's schema definition
    this.form = this.createFormGroup();

    // Apply any initial value that was set before initialization
    if (this.initialValue !== null) {
      this.form.patchValue(this.initialValue, { emitEvent: false });
    }

    // Subscribe to value changes and propagate to parent
    this.form.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe((value) => {
        this.onChange(value);
        this.onTouched();
      });

    // Subscribe to status changes to propagate validation state to parent
    // This is necessary because Angular doesn't automatically propagate validation
    // from ControlValueAccessor to parent control
    this.form.statusChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        if (this.ngControl?.control) {
          this.ngControl.control.updateValueAndValidity({ emitEvent: true });
        }
      });

    // Manually register validator to avoid circular dependency with NG_VALIDATORS provider
    if (this.ngControl?.control) {
      this.ngControl.control.addValidators(() => this.validate());
      this.ngControl.control.updateValueAndValidity({ emitEvent: false });
    }
  }

  // ==================== ControlValueAccessor Implementation ====================

  writeValue(value: T | null): void {
    if (!this.form) {
      // Form not initialized yet - buffer the value to apply after ngOnInit
      this.initialValue = value;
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

  // ==================== Validator Implementation ====================

  validate(): ValidationErrors | null {
    return this.form?.invalid ? { subFormInvalid: true } : null;
  }

  // ==================== Cleanup ====================

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
