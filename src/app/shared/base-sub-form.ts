import { Directive, OnInit, OnDestroy, inject } from '@angular/core';
import {
  ControlValueAccessor,
  FormGroup,
  NgControl,
  ValidationErrors,
  Validator,
} from '@angular/forms';
import { Subject, takeUntil, distinctUntilChanged } from 'rxjs';

/**
 * Base class for sub-form components using ControlValueAccessor pattern.
 *
 * Child classes only need to implement createFormGroup() - everything else is handled automatically.
 * Supports arbitrary nesting - a sub-form can contain other sub-forms.
 */
@Directive()
export abstract class BaseSubForm<T>
  implements ControlValueAccessor, Validator, OnInit, OnDestroy
{
  protected ngControl = inject(NgControl, { self: true, optional: true });
  protected destroy$ = new Subject<void>();

  public form!: FormGroup;
  private initialValue: T | null = null;
  private defaultFormValue: T | null = null;
  private onChange: (value: T | null) => void = () => {};
  private onTouched: () => void = () => {};

  constructor() {
    // Manual registration avoids circular dependency with NG_VALUE_ACCESSOR provider
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
    }
  }

  protected abstract createFormGroup(): FormGroup;

  ngOnInit() {
    this.form = this.createFormGroup();
    this.defaultFormValue = this.form.value;

    // Apply any buffered initial value
    if (this.initialValue !== null) {
      this.form.patchValue(this.initialValue, { emitEvent: false });
    }

    // Propagate value changes to parent
    this.form.valueChanges
      .pipe(
        distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b)),
        takeUntil(this.destroy$)
      )
      .subscribe((value) => {
        this.onChange(value);
        this.onTouched();
      });

    // Propagate validation status to parent
    this.form.statusChanges.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.ngControl?.control?.updateValueAndValidity({ emitEvent: false });
    });

    // Manual validator registration avoids circular dependency with NG_VALIDATORS provider
    if (this.ngControl?.control) {
      this.ngControl.control.addValidators(() => this.validate());
      this.ngControl.control.updateValueAndValidity({ emitEvent: false });
    }

    // Emit defaults so parent knows initial state
    this.onChange(this.form.value);
  }

  writeValue(value: T | null | undefined) {
    if (!this.form) {
      this.initialValue = value === undefined ? null : value;
      return;
    }

    if (value === undefined) {
      // Reset to defaults: propagate undefined to children (handles nested CVAs),
      // then patch with stored non-null defaults (handles leaf forms)
      Object.keys(this.form.controls).forEach((key) => {
        this.form.get(key)?.setValue(undefined, { emitEvent: false });
      });

      if (this.defaultFormValue) {
        const patchValue: any = {};
        Object.keys(this.defaultFormValue).forEach((key) => {
          const defaultVal = (this.defaultFormValue as any)[key];
          if (defaultVal !== null) {
            patchValue[key] = defaultVal;
          }
        });
        if (Object.keys(patchValue).length > 0) {
          this.form.patchValue(patchValue, { emitEvent: false });
        }
      }

      this.onChange(this.form.value);
    } else if (value === null) {
      this.form.reset(undefined, { emitEvent: false });
    } else {
      this.form.patchValue(value, { emitEvent: false });
    }
  }

  registerOnChange(fn: (value: T | null) => void) {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void) {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean) {
    if (!this.form) return;
    isDisabled ? this.form.disable() : this.form.enable();
  }

  validate(): ValidationErrors | null {
    return this.form?.invalid ? { subFormInvalid: true } : null;
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
