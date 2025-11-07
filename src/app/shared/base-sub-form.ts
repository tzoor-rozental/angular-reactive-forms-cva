import { Directive, OnInit, inject, DestroyRef } from '@angular/core';
import {
  ControlValueAccessor,
  FormGroup,
  NgControl,
  ValidationErrors,
  Validator,
} from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

/**
 * Base class for custom form and input components.
 *
 * Child classes only need to implement createFormGroup().
 */
@Directive()
export abstract class BaseSubForm<T>
  implements ControlValueAccessor, Validator, OnInit
{
  public form!: FormGroup;

  private ngControl = inject(NgControl, { self: true });
  private destroyRef = inject(DestroyRef);
  private defaultFormValue: T | null = null;

  private onChange = (_value: T | null): void => {
    // Intentionally empty - overridden by registerOnChange
  };
  private onTouched = (): void => {
    // Intentionally empty - overridden by registerOnTouched
  };

  constructor() {
    this.ngControl.valueAccessor = this;
  }

  protected abstract createFormGroup(): FormGroup;

  ngOnInit() {
    this.form = this.createFormGroup();
    this.defaultFormValue = this.form.value;

    // Setup internal form value changes propagation to parent form
    this.form.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        this.onChange(value);
      });

    // Register validators through ngControl
    this.ngControl.control.addValidators(() => this.validate());

    // Emit initial value so default values are propagated to parent form
    this.onChange(this.form.value);
  }

  writeValue(value: T | null | undefined): void {
    if (!this.form) return;

    if (value === undefined) {
      this.form.reset(this.defaultFormValue);
    } else if (value === null) {
      this.form.reset(null, { emitEvent: false });
    } else {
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
    if (!this.form) return;
    if (isDisabled) {
      this.form.disable();
    } else {
      this.form.enable();
    }
  }

  validate(): ValidationErrors | null {
    return this.form?.invalid ? { subFormInvalid: true } : null;
  }
}
