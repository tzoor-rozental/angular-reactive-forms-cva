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
  private defaultFormValue: T | null = null; // Store the default value from createFormGroup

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

    // Store the default value so we can reset to it later
    this.defaultFormValue = this.form.value;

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

    // Emit initial form value to parent so it knows about our defaults
    this.onChange(this.form.value);
  }

  // ==================== ControlValueAccessor Implementation ====================

  writeValue(value: T | null | undefined): void {
    if (!this.form) {
      // Form not initialized yet - buffer the value to apply after ngOnInit
      this.initialValue = value === undefined ? null : value;
      return;
    }

    if (value === undefined) {
      // Reset to default values using a two-step process:
      // Step 1: Propagate undefined to child controls (handles nested ControlValueAccessors)
      Object.keys(this.form.controls).forEach(key => {
        this.form.get(key)?.setValue(undefined, { emitEvent: false });
      });

      // Step 2: Patch with stored defaults, but only for non-null values
      // This handles leaf forms with actual default values while avoiding
      // overwriting nested CVA defaults with null
      if (this.defaultFormValue) {
        const patchValue: any = {};
        Object.keys(this.defaultFormValue).forEach(key => {
          const defaultVal = (this.defaultFormValue as any)[key];
          if (defaultVal !== null) {
            patchValue[key] = defaultVal;
          }
        });
        if (Object.keys(patchValue).length > 0) {
          this.form.patchValue(patchValue, { emitEvent: false });
        }
      }

      // Emit the current form value (which now contains all defaults) to parent
      this.onChange(this.form.value);
    } else if (value === null) {
      // Clear the form (set to null/empty)
      this.form.reset(undefined, { emitEvent: false });
    } else {
      // Set specific value
      this.form.patchValue(value, { emitEvent: false });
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
