# Angular Reactive Forms - ControlValueAccessor Pattern

A clean implementation of Angular reactive forms showcasing the **ControlValueAccessor (CVA)** pattern with nested sub-forms and minimal boilerplate through base class abstraction.

## Architecture Overview

This demo showcases how to properly implement Angular's **ControlValueAccessor** interface with a reusable base class that eliminates boilerplate while maintaining clean separation of concerns.

### Key Features

1. **ControlValueAccessor Pattern**: Sub-forms integrate seamlessly with Angular's form system
2. **Base Class Abstraction**: `BaseSubForm<T>` handles all CVA boilerplate automatically
3. **Smart Value Handling**: Distinguishes between reset (`undefined`), clear (`null`), and update (value)
4. **Automatic Validation Propagation**: Child form validation state flows to parent via `Validator` interface
5. **Minimal Implementation**: Sub-forms only implement `createFormGroup()` - that's it!
6. **Type-Safe**: Full TypeScript support with generic typing
7. **OnPush Change Detection**: Optimized performance with `ChangeDetectionStrategy.OnPush`
8. **Comprehensive Testing**: 186 Playwright E2E tests covering all scenarios

## Project Structure

```
src/app/
├── shared/
│   └── base-sub-form.ts                           # Abstract base class implementing CVA
├── components/
│   ├── reservation-details-sub-form/
│   │   └── reservation-details-sub-form.component.ts # Reservation details sub-form
│   └── book-reservation-form/
│       └── book-reservation-form.component.ts     # Parent form aggregating sub-forms
└── app.component.ts                               # Root component
```

## How It Works

### 1. Base Sub-Form Class

The `BaseSubForm<T>` abstract class handles all CVA boilerplate:

- ✅ Implements `ControlValueAccessor` interface
  - `writeValue()`: Handles parent → child value flow with smart semantics
  - `registerOnChange()`: Registers callback for child → parent updates
  - `registerOnTouched()`: Registers callback for touch events
  - `setDisabledState()`: Handles enabled/disabled state from parent
- ✅ Implements `Validator` interface for validation propagation
- ✅ Manages form lifecycle and automatic cleanup via `DestroyRef`
- ✅ Propagates internal form changes to parent automatically
- ✅ Emits initial default values to parent on initialization

**Child classes only need to**:
1. Extend `BaseSubForm<YourValueType>`
2. Implement `createFormGroup()` to define their schema

That's it! No `ngOnInit` override needed, no manual CVA wiring required.

### 2. Example Sub-Form

Here's a real example from this repo:

```typescript
@Component({
  selector: 'app-reservation-details-sub-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<!-- Your template here -->`,
})
export class ReservationDetailsSubFormComponent extends BaseSubForm<ReservationDetailsFormValue> {

  deliveryMethodControl = new FormControl<DeliveryMethodType>('pickup', {
    validators: [Validators.required],
  });

  reservationDateControl = new FormControl(this.getInitialDate(), {
    validators: [Validators.required, futureDateValidator()],
  });

  // This is the ONLY method you need to implement!
  protected createFormGroup() {
    return new FormGroup({
      deliveryMethod: this.deliveryMethodControl,
      reservationDate: this.reservationDateControl,
    });
  }

  private getInitialDate(): string {
    const initialDate = new Date();
    initialDate.setDate(initialDate.getDate() + 7);
    return initialDate.toISOString().split('T')[0];
  }
}
```

That's it! No need to:
- Manually implement `ControlValueAccessor` methods (`writeValue`, `registerOnChange`, etc.)
- Override `ngOnInit` to call initialization
- Set up `onChange`/`onTouched` callbacks
- Handle validation propagation to parent
- Manage subscriptions and cleanup (handled by `DestroyRef`)

### 3. Parent Form Usage

The parent form treats sub-forms as simple form controls:

```typescript
@Component({
  selector: 'app-book-reservation-form',
  template: `
    <form [formGroup]="form">
      <app-reservation-details-sub-form formControlName="reservationDetails" />

      <button [disabled]="form.invalid" (click)="onSubmit()">
        Submit Reservation
      </button>
    </form>
  `
})
export class BookReservationFormComponent implements OnInit {
  form!: FormGroup;

  ngOnInit(): void {
    // Parent only knows control names, not internal structure!
    this.form = new FormGroup({
      reservationDetails: new FormControl(null)
    });
  }

  onSubmit(): void {
    console.log(this.form.value);
    // { reservationDetails: { deliveryMethod: 'pickup', reservationDate: '2025-11-15' } }
  }
}
```

### 4. Smart `writeValue()` Handling

The `BaseSubForm` implements intelligent value handling that distinguishes between different update scenarios:

| Value | Behavior | Use Case |
|-------|----------|----------|
| `undefined` | Reset to defaults (emits events) | User clicks "Reset Form" button |
| `null` | Clear all fields (silent) | Parent programmatically clears the form |
| `{...}` | Update with data (silent) | API data loads, parent patches value |

**Example:**
```typescript
// Reset to defaults - sub-form tells parent what defaults are
parentForm.reset();  // Sends undefined → child resets and emits defaults

// Clear form - parent already knows it's null
parentForm.patchValue({ reservationDetails: null });  // Silent clear

// Update with API data - parent already has this data
parentForm.patchValue({ reservationDetails: apiData });  // Silent update
```

**Why this matters:** The `emitEvent` flag is carefully managed to prevent circular updates while ensuring the parent stays in sync when needed.

## Benefits

### 1. Separation of Concerns
Each sub-form is responsible for its own:
- Validation rules
- Error messages
- UI layout
- Business logic

### 2. Reusability
Sub-forms can be reused across different parent forms without modification.

### 3. Maintainability
Changes to a field's validation or UI only require modifying that sub-form component.

### 4. Testability
Each sub-form can be tested in isolation with its own unit tests.

### 5. Scalability
Adding new fields is as simple as:
1. Create a new sub-form component
2. Add it to the parent form template
3. Done!

## Running the Demo

```bash
# Install dependencies
npm install

# Start development server
npm start
# Opens automatically at http://localhost:4200

# Run E2E tests
npm test
```

## Testing

This project includes comprehensive E2E testing:
- **186 Playwright tests** covering all form scenarios
- Tests for value propagation, validation, reset/clear, and edge cases
- See [TESTING.md](./TESTING.md) for details

## Validation Propagation

The `BaseSubForm` implements Angular's `Validator` interface to propagate validation state to the parent:

```typescript
// In BaseSubForm
validate(): ValidationErrors | null {
  return this.form?.invalid ? { subFormInvalid: true } : null;
}
```

**How it works:**

```
User types in child form field
       ↓
Child internal FormGroup validates
       ↓
Angular calls validate() on parent control
       ↓
Parent control receives { subFormInvalid: true } or null
       ↓
Parent form updates its validity status
       ↓
UI reflects validation state (e.g., disabled submit button)
```

**In the parent:**
```typescript
// Check if sub-form is invalid
parentForm.get('reservationDetails')?.hasError('subFormInvalid')  // true/false

// Parent form automatically becomes invalid if child is invalid
parentForm.valid  // false when any sub-form is invalid
```

The parent form's submit button automatically disables when **any** sub-form is invalid!

## Demo Application

The demo implements a book reservation form with:

1. **Reservation Details Sub-Form**
   - Delivery method selection (radio buttons: pickup/delivery)
   - Reservation end date (with future date validation)
   - All validations are encapsulated within the sub-form

2. **Parent Form**
   - Aggregates the sub-form
   - Displays overall form validity
   - Handles form submission
   - Reset and clear functionality

## Extending the Pattern

To add a new sub-form:

**Step 1:** Create a new sub-form component:

```typescript
export interface MyFieldFormValue {
  myField: string;
}

@Component({
  selector: 'app-my-field-sub-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [formGroup]="form">
      <input formControlName="myField" placeholder="Enter value" />
    </div>
  `,
})
export class MyFieldSubFormComponent extends BaseSubForm<MyFieldFormValue> {
  protected createFormGroup(): FormGroup {
    return new FormGroup({
      myField: new FormControl('', [Validators.required])
    });
  }
}
```

**Step 2:** Add to parent form:

```typescript
this.form = new FormGroup({
  reservationDetails: new FormControl(null),
  myField: new FormControl(null), // ← Add this
});
```

**Step 3:** Add to template:

```html
<app-my-field-sub-form formControlName="myField" />
```

Done! The new sub-form is fully integrated with:
- ✅ Automatic value propagation (parent ↔ child)
- ✅ Validation propagation to parent
- ✅ Reset/clear functionality
- ✅ Disabled state handling

## Key Takeaways

- ✅ **ControlValueAccessor Done Right**: Clean implementation of Angular's CVA interface
- ✅ **Minimal Boilerplate**: Implement only `createFormGroup()` - everything else is automatic
- ✅ **Smart Value Handling**: Intelligent `writeValue()` with `undefined`/`null`/value semantics
- ✅ **Automatic Validation**: Child validation state propagates to parent via `Validator` interface
- ✅ **Type-Safe**: Generic `BaseSubForm<T>` with full TypeScript support
- ✅ **Modern Angular**: Uses `inject()`, `DestroyRef`, and standalone components
- ✅ **OnPush Change Detection**: Optimized performance with `ChangeDetectionStrategy.OnPush`
- ✅ **Production-Ready**: 186 Playwright E2E tests covering all edge cases
- ✅ **Scalable**: Add new sub-forms without touching existing code
- ✅ **Maintainable**: Each sub-form is self-contained with its own validation and UI

## Additional Documentation

- [TESTING.md](./TESTING.md) - Comprehensive testing guide
- [CHANGE_DETECTION.md](./CHANGE_DETECTION.md) - OnPush strategy documentation

## License

MIT
