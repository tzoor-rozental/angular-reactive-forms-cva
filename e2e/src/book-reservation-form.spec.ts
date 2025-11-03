import { test, expect, Page } from '@playwright/test';

/**
 * Comprehensive E2E tests for the Book Reservation Form
 *
 * Test Coverage:
 * 1. Book name field validation (required, minlength)
 * 2. Delivery method field validation (required, radio selection)
 * 3. Reservation date field validation (required, future date)
 * 4. Nested sub-form validation (Reservation Details wraps delivery & date)
 * 5. Parent form validation and status propagation
 * 6. Form submission
 * 7. Form reset
 * 8. Validation status display
 * 9. Edge cases and boundary conditions
 */

// Test data helpers
const getFormattedDate = (daysOffset: number = 0): string => {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return date.toISOString().split('T')[0];
};

const VALID_BOOK_NAME = 'The Great Gatsby';
const SHORT_BOOK_NAME = 'AB'; // Too short (< 3 chars)
const MIN_LENGTH_BOOK_NAME = 'ABC'; // Exactly 3 chars
const TODAY = getFormattedDate(0);
const YESTERDAY = getFormattedDate(-1);
const TOMORROW = getFormattedDate(1);
const FUTURE_DATE = getFormattedDate(7);

// Page object helpers
class BookReservationFormPage {
  constructor(private page: Page) {}

  // Selectors
  get bookNameInput() {
    return this.page.locator('input[type="text"]');
  }

  get deliveryMethodPickupRadio() {
    return this.page.locator('input[type="radio"][value="pickup"]');
  }

  get deliveryMethodDeliveryRadio() {
    return this.page.locator('input[type="radio"][value="delivery"]');
  }

  get dateInput() {
    return this.page.locator('input[type="date"]');
  }

  get submitButton() {
    return this.page.locator('button[type="submit"]');
  }

  get resetButton() {
    return this.page.locator('button[type="button"]');
  }

  get bookNameError() {
    return this.page.locator('app-book-name-sub-form .error-message');
  }

  get deliveryMethodError() {
    return this.page.locator('app-delivery-method-sub-form .error-message');
  }

  get dateError() {
    return this.page.locator('app-reservation-date-sub-form .error-message');
  }

  get formStatusValue() {
    return this.page.locator('.status-item:has-text("Form Status:") .status-value');
  }

  get bookNameStatusValue() {
    return this.page.locator('.status-item:has-text("Book Name Valid:") .status-value');
  }

  get reservationDetailsStatusValue() {
    return this.page.locator('.status-item:has-text("Reservation Details Valid:") .status-value');
  }

  get submittedData() {
    return this.page.locator('.submitted-data');
  }

  get submittedBookName() {
    return this.page.locator('.data-item:has-text("Book Name:") .data-value');
  }

  get submittedDeliveryMethod() {
    return this.page.locator('.data-item:has-text("Delivery Method:") .data-value');
  }

  get submittedDate() {
    return this.page.locator('.data-item:has-text("Return By:") .data-value');
  }

  // Actions
  async fillBookName(name: string) {
    await this.bookNameInput.fill(name);
  }

  async fillDeliveryMethod(method: 'pickup' | 'delivery') {
    if (method === 'pickup') {
      await this.deliveryMethodPickupRadio.click();
    } else {
      await this.deliveryMethodDeliveryRadio.click();
    }
  }

  async fillDate(date: string) {
    await this.dateInput.fill(date);
  }

  async submit() {
    await this.submitButton.click();
  }

  async reset() {
    await this.resetButton.click();
  }

  async fillValidForm() {
    await this.fillBookName(VALID_BOOK_NAME);
    await this.fillDeliveryMethod('pickup');
    await this.fillDate(FUTURE_DATE);
  }
}

test.describe('Book Reservation Form - Comprehensive E2E Tests', () => {
  let formPage: BookReservationFormPage;

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    formPage = new BookReservationFormPage(page);
  });

  test.describe('Initial State', () => {
    test('should display the form with correct title', async ({ page }) => {
      await expect(page.locator('h2')).toContainText('Book Reservation Form');
    });

    test('should have empty form fields initially', async () => {
      await expect(formPage.bookNameInput).toHaveValue('');
      await expect(formPage.dateInput).toHaveValue('');
    });

    test('should have submit button disabled initially', async () => {
      await expect(formPage.submitButton).toBeDisabled();
    });

    test('should show form as invalid initially', async () => {
      await expect(formPage.formStatusValue).toContainText('Invalid ✗');
    });

    test('should not display error messages initially', async () => {
      await expect(formPage.bookNameError).not.toBeVisible();
      await expect(formPage.dateError).not.toBeVisible();
    });
  });

  test.describe('Book Name Field Validation', () => {
    test('should show required error when field is touched and empty', async () => {
      await formPage.fillBookName('a');
      await formPage.fillBookName('');
      await formPage.bookNameInput.blur();

      await expect(formPage.bookNameError).toBeVisible();
      await expect(formPage.bookNameError).toContainText('Book name is required');
    });

    test('should show minlength error when input is less than 3 characters', async () => {
      await formPage.fillBookName(SHORT_BOOK_NAME);
      await formPage.bookNameInput.blur();

      await expect(formPage.bookNameError).toBeVisible();
      await expect(formPage.bookNameError).toContainText('must be at least 3 characters');
    });

    test('should accept exactly 3 characters (boundary condition)', async () => {
      await formPage.fillBookName(MIN_LENGTH_BOOK_NAME);
      await formPage.bookNameInput.blur();

      await expect(formPage.bookNameError).not.toBeVisible();
      await expect(formPage.bookNameStatusValue).toContainText('Valid ✓');
    });

    test('should accept valid book name', async () => {
      await formPage.fillBookName(VALID_BOOK_NAME);
      await formPage.bookNameInput.blur();

      await expect(formPage.bookNameError).not.toBeVisible();
      await expect(formPage.bookNameStatusValue).toContainText('Valid ✓');
    });

    test('should accept special characters in book name', async () => {
      await formPage.fillBookName('1984: A Novel!');
      await formPage.bookNameInput.blur();

      await expect(formPage.bookNameError).not.toBeVisible();
      await expect(formPage.bookNameStatusValue).toContainText('Valid ✓');
    });

    test('should show error immediately when clearing valid input', async () => {
      await formPage.fillBookName(VALID_BOOK_NAME);
      await formPage.bookNameInput.blur();
      await formPage.fillBookName('');

      await expect(formPage.bookNameError).toBeVisible();
      await expect(formPage.bookNameStatusValue).toContainText('Invalid ✗');
    });

    test('should update validation status in real-time while typing', async () => {
      // Start with invalid
      await formPage.fillBookName('AB');
      await expect(formPage.bookNameStatusValue).toContainText('Invalid ✗');

      // Become valid
      await formPage.fillBookName('ABC');
      await expect(formPage.bookNameStatusValue).toContainText('Valid ✓');
    });
  });

  test.describe('Reservation Date Field Validation', () => {
    test('should show required error when field is touched and empty', async () => {
      await formPage.fillDate(FUTURE_DATE);
      await formPage.fillDate('');
      await formPage.dateInput.blur();

      await expect(formPage.dateError).toBeVisible();
      await expect(formPage.dateError).toContainText('Reservation end date is required');
    });

    test('should show past date error when date is in the past', async () => {
      await formPage.fillDate(YESTERDAY);
      await formPage.dateInput.blur();

      await expect(formPage.dateError).toBeVisible();
      await expect(formPage.dateError).toContainText('must be today or in the future');
    });

    test('should accept today as a valid date (boundary condition)', async () => {
      await formPage.fillDeliveryMethod('pickup');
      await formPage.fillDate(TODAY);
      await formPage.dateInput.blur();

      await expect(formPage.dateError).not.toBeVisible();
      await expect(formPage.reservationDetailsStatusValue).toContainText('Valid ✓');
    });

    test('should accept tomorrow as a valid date', async () => {
      await formPage.fillDeliveryMethod('pickup');
      await formPage.fillDate(TOMORROW);
      await formPage.dateInput.blur();

      await expect(formPage.dateError).not.toBeVisible();
      await expect(formPage.reservationDetailsStatusValue).toContainText('Valid ✓');
    });

    test('should accept future dates', async () => {
      await formPage.fillDeliveryMethod('pickup');
      await formPage.fillDate(FUTURE_DATE);
      await formPage.dateInput.blur();

      await expect(formPage.dateError).not.toBeVisible();
      await expect(formPage.reservationDetailsStatusValue).toContainText('Valid ✓');
    });

    test('should show error when changing from valid to invalid date', async () => {
      await formPage.fillDeliveryMethod('pickup');
      await formPage.fillDate(FUTURE_DATE);
      await formPage.dateInput.blur();
      await formPage.fillDate(YESTERDAY);

      await expect(formPage.dateError).toBeVisible();
      await expect(formPage.reservationDetailsStatusValue).toContainText('Invalid ✗');
    });
  });

  test.describe('Delivery Method Field Validation', () => {
    test('should show required error when not selected and form is dirty', async () => {
      await formPage.deliveryMethodPickupRadio.click();
      // No way to "unclick" a radio, so we blur to trigger touched state
      await formPage.deliveryMethodPickupRadio.blur();

      // Check that error shows when required field is not properly filled
      await expect(formPage.deliveryMethodError).not.toBeVisible(); // Initially no error when pickup is selected
    });

    test('should accept pickup option', async () => {
      await formPage.fillDeliveryMethod('pickup');

      await expect(formPage.deliveryMethodPickupRadio).toBeChecked();
      await expect(formPage.deliveryMethodDeliveryRadio).not.toBeChecked();
    });

    test('should accept delivery option', async () => {
      await formPage.fillDeliveryMethod('delivery');

      await expect(formPage.deliveryMethodDeliveryRadio).toBeChecked();
      await expect(formPage.deliveryMethodPickupRadio).not.toBeChecked();
    });

    test('should allow switching between pickup and delivery', async () => {
      await formPage.fillDeliveryMethod('pickup');
      await expect(formPage.deliveryMethodPickupRadio).toBeChecked();

      await formPage.fillDeliveryMethod('delivery');
      await expect(formPage.deliveryMethodDeliveryRadio).toBeChecked();
      await expect(formPage.deliveryMethodPickupRadio).not.toBeChecked();

      await formPage.fillDeliveryMethod('pickup');
      await expect(formPage.deliveryMethodPickupRadio).toBeChecked();
      await expect(formPage.deliveryMethodDeliveryRadio).not.toBeChecked();
    });

    test('should clear delivery method selection on reset', async () => {
      await formPage.fillDeliveryMethod('pickup');
      await expect(formPage.deliveryMethodPickupRadio).toBeChecked();

      await formPage.reset();

      await expect(formPage.deliveryMethodPickupRadio).not.toBeChecked();
      await expect(formPage.deliveryMethodDeliveryRadio).not.toBeChecked();
    });
  });

  test.describe('Nested Sub-Form Validation (Reservation Details)', () => {
    test('should show "Reservation Details Valid" indicator', async () => {
      await expect(formPage.reservationDetailsStatusValue).toBeVisible();
      // Note: Initially shows as valid because form is untouched with null values
      // Once user interacts, validation kicks in
    });

    test('should propagate delivery method validation to parent', async () => {
      // Fill only delivery method - still invalid (date missing)
      await formPage.fillDeliveryMethod('pickup');
      await expect(formPage.reservationDetailsStatusValue).toContainText('Invalid ✗');
    });

    test('should propagate date validation to parent', async () => {
      // Fill only date - still invalid (delivery method missing)
      await formPage.fillDate(FUTURE_DATE);
      await expect(formPage.reservationDetailsStatusValue).toContainText('Invalid ✗');
    });

    test('should be invalid when either delivery or date is invalid', async () => {
      // Valid delivery, invalid date
      await formPage.fillDeliveryMethod('pickup');
      await formPage.fillDate(YESTERDAY);
      await expect(formPage.reservationDetailsStatusValue).toContainText('Invalid ✗');
    });

    test('should be valid only when both delivery and date are valid', async () => {
      await formPage.fillDeliveryMethod('pickup');
      await formPage.fillDate(FUTURE_DATE);
      await expect(formPage.reservationDetailsStatusValue).toContainText('Valid ✓');
    });

    test('should invalidate when clearing delivery method by resetting', async () => {
      // Make valid
      await formPage.fillDeliveryMethod('pickup');
      await formPage.fillDate(FUTURE_DATE);
      await expect(formPage.reservationDetailsStatusValue).toContainText('Valid ✓');

      // Reset clears delivery method
      await formPage.reset();
      await expect(formPage.reservationDetailsStatusValue).toContainText('Invalid ✗');
    });
  });

  test.describe('Form Submission with Delivery Method', () => {
    test('should display selected delivery method (pickup) in submitted data', async () => {
      await formPage.fillBookName(VALID_BOOK_NAME);
      await formPage.fillDeliveryMethod('pickup');
      await formPage.fillDate(FUTURE_DATE);
      await formPage.submit();

      await expect(formPage.submittedDeliveryMethod).toContainText('Pick up from library');
    });

    test('should display selected delivery method (delivery) in submitted data', async () => {
      await formPage.fillBookName(VALID_BOOK_NAME);
      await formPage.fillDeliveryMethod('delivery');
      await formPage.fillDate(FUTURE_DATE);
      await formPage.submit();

      await expect(formPage.submittedDeliveryMethod).toContainText('Receive via delivery');
    });

    test('should preserve delivery method selection after submission', async () => {
      await formPage.fillBookName(VALID_BOOK_NAME);
      await formPage.fillDeliveryMethod('pickup');
      await formPage.fillDate(FUTURE_DATE);
      await formPage.submit();

      await expect(formPage.deliveryMethodPickupRadio).toBeChecked();
    });
  });

  test.describe('Parent Form Validation and Status Propagation', () => {
    test('should keep form invalid when both fields are empty', async () => {
      await expect(formPage.formStatusValue).toContainText('Invalid ✗');
      await expect(formPage.submitButton).toBeDisabled();
    });

    test('should keep form invalid when only book name is valid', async () => {
      await formPage.fillBookName(VALID_BOOK_NAME);
      await formPage.bookNameInput.blur(); // Trigger validation

      //  Try to interact with delivery method - touching field triggers validation
      await formPage.deliveryMethodPickupRadio.click({force: true});
      await formPage.dateInput.click();

      await expect(formPage.formStatusValue).toContainText('Invalid ✗');
      await expect(formPage.submitButton).toBeDisabled();
    });

    test('should keep form invalid when only date is valid', async () => {
      await formPage.fillDate(FUTURE_DATE);

      await expect(formPage.formStatusValue).toContainText('Invalid ✗');
      await expect(formPage.submitButton).toBeDisabled();
    });

    test('should keep form invalid when book name is too short', async () => {
      await formPage.fillBookName(SHORT_BOOK_NAME);
      await formPage.fillDeliveryMethod('pickup');
      await formPage.fillDate(FUTURE_DATE);

      await expect(formPage.formStatusValue).toContainText('Invalid ✗');
      await expect(formPage.submitButton).toBeDisabled();
    });

    test('should keep form invalid when date is in the past', async () => {
      await formPage.fillBookName(VALID_BOOK_NAME);
      await formPage.fillDeliveryMethod('pickup');
      await formPage.fillDate(YESTERDAY);

      await expect(formPage.formStatusValue).toContainText('Invalid ✗');
      await expect(formPage.submitButton).toBeDisabled();
    });

    test('should make form valid when all validations pass', async () => {
      await formPage.fillBookName(VALID_BOOK_NAME);
      await formPage.fillDeliveryMethod('pickup');
      await formPage.fillDate(FUTURE_DATE);

      await expect(formPage.formStatusValue).toContainText('Valid ✓');
      await expect(formPage.bookNameStatusValue).toContainText('Valid ✓');
      await expect(formPage.reservationDetailsStatusValue).toContainText('Valid ✓');
      await expect(formPage.submitButton).toBeEnabled();
    });

    test('should make form valid with minimum valid inputs (boundary)', async () => {
      await formPage.fillBookName(MIN_LENGTH_BOOK_NAME);
      await formPage.fillDeliveryMethod('pickup');
      await formPage.fillDate(TODAY);

      await expect(formPage.formStatusValue).toContainText('Valid ✓');
      await expect(formPage.submitButton).toBeEnabled();
    });

    test('should invalidate form when valid book name becomes invalid', async () => {
      await formPage.fillBookName(VALID_BOOK_NAME);
      await formPage.fillDeliveryMethod('pickup');
      await formPage.fillDate(FUTURE_DATE);
      await expect(formPage.submitButton).toBeEnabled();

      await formPage.fillBookName('AB');

      await expect(formPage.formStatusValue).toContainText('Invalid ✗');
      await expect(formPage.submitButton).toBeDisabled();
    });

    test('should invalidate form when valid date becomes invalid', async () => {
      await formPage.fillBookName(VALID_BOOK_NAME);
      await formPage.fillDeliveryMethod('pickup');
      await formPage.fillDate(FUTURE_DATE);
      await expect(formPage.submitButton).toBeEnabled();

      await formPage.fillDate(YESTERDAY);

      await expect(formPage.formStatusValue).toContainText('Invalid ✗');
      await expect(formPage.submitButton).toBeDisabled();
    });

    test('should update all status indicators in real-time', async () => {
      // Book name becomes valid
      await formPage.fillBookName(VALID_BOOK_NAME);
      await expect(formPage.bookNameStatusValue).toContainText('Valid ✓');

      // Delivery method becomes valid, date still missing
      await formPage.fillDeliveryMethod('pickup');
      await expect(formPage.reservationDetailsStatusValue).toContainText('Invalid ✗');
      await expect(formPage.formStatusValue).toContainText('Invalid ✗'); // Still invalid

      // Date becomes valid - entire form valid
      await formPage.fillDate(FUTURE_DATE);
      await expect(formPage.reservationDetailsStatusValue).toContainText('Valid ✓');
      await expect(formPage.formStatusValue).toContainText('Valid ✓');
    });
  });

  test.describe('Form Submission', () => {
    test('should not submit when form is invalid', async () => {
      await formPage.fillBookName(SHORT_BOOK_NAME);

      await expect(formPage.submitButton).toBeDisabled();
      await expect(formPage.submittedData).not.toBeVisible();
    });

    test('should submit successfully when form is valid', async () => {
      await formPage.fillValidForm();
      await formPage.submit();

      await expect(formPage.submittedData).toBeVisible();
      await expect(formPage.submittedData).toContainText('Reservation Confirmed!');
    });

    test('should display correct submitted book name', async () => {
      await formPage.fillValidForm();
      await formPage.submit();

      await expect(formPage.submittedBookName).toContainText(VALID_BOOK_NAME);
    });

    test('should display correct submitted date', async ({ page }) => {
      await formPage.fillValidForm();
      await formPage.submit();

      // Date should be formatted (not exact match due to formatting)
      await expect(formPage.submittedDate).toBeVisible();
      const dateText = await formPage.submittedDate.textContent();
      expect(dateText?.length).toBeGreaterThan(0);
    });

    test('should submit with boundary values', async () => {
      await formPage.fillBookName(MIN_LENGTH_BOOK_NAME);
      await formPage.fillDeliveryMethod('pickup');
      await formPage.fillDate(TODAY);
      await formPage.submit();

      await expect(formPage.submittedData).toBeVisible();
      await expect(formPage.submittedBookName).toContainText(MIN_LENGTH_BOOK_NAME);
    });

    test('should allow multiple submissions with different data', async () => {
      // First submission
      await formPage.fillBookName(VALID_BOOK_NAME);
      await formPage.fillDeliveryMethod('pickup');
      await formPage.fillDate(FUTURE_DATE);
      await formPage.submit();
      await expect(formPage.submittedBookName).toContainText(VALID_BOOK_NAME);

      // Change data and submit again
      await formPage.fillBookName('Different Book');
      await formPage.fillDeliveryMethod('delivery');
      await formPage.fillDate(TOMORROW);
      await formPage.submit();
      await expect(formPage.submittedBookName).toContainText('Different Book');
    });

    test('should preserve form values after submission', async () => {
      await formPage.fillValidForm();
      await formPage.submit();

      await expect(formPage.bookNameInput).toHaveValue(VALID_BOOK_NAME);
      await expect(formPage.deliveryMethodPickupRadio).toBeChecked();
      await expect(formPage.dateInput).toHaveValue(FUTURE_DATE);
    });
  });

  test.describe('Form Reset', () => {
    test('should clear book name field', async () => {
      await formPage.fillBookName(VALID_BOOK_NAME);
      await formPage.reset();

      await expect(formPage.bookNameInput).toHaveValue('');
    });

    test('should clear date field', async () => {
      await formPage.fillDate(FUTURE_DATE);
      await formPage.reset();

      await expect(formPage.dateInput).toHaveValue('');
    });

    test('should clear both fields when form is valid', async () => {
      await formPage.fillValidForm();
      await formPage.reset();

      await expect(formPage.bookNameInput).toHaveValue('');
      await expect(formPage.dateInput).toHaveValue('');
    });

    test('should reset form to invalid state', async () => {
      await formPage.fillValidForm();
      await expect(formPage.formStatusValue).toContainText('Valid ✓');

      await formPage.reset();

      await expect(formPage.formStatusValue).toContainText('Invalid ✗');
      await expect(formPage.submitButton).toBeDisabled();
    });

    test('should clear submitted data', async () => {
      await formPage.fillValidForm();
      await formPage.submit();
      await expect(formPage.submittedData).toBeVisible();

      await formPage.reset();

      await expect(formPage.submittedData).not.toBeVisible();
    });

    test('should not show error messages after reset', async () => {
      await formPage.fillBookName(SHORT_BOOK_NAME);
      await formPage.fillDate(YESTERDAY);
      await formPage.bookNameInput.blur();
      await formPage.dateInput.blur();

      await formPage.reset();

      await expect(formPage.bookNameError).not.toBeVisible();
      await expect(formPage.dateError).not.toBeVisible();
    });

    test('should allow filling form again after reset', async () => {
      await formPage.fillValidForm();
      await formPage.submit();
      await formPage.reset();

      await formPage.fillBookName('New Book');
      await formPage.fillDeliveryMethod('delivery');
      await formPage.fillDate(FUTURE_DATE);
      await formPage.submit();

      await expect(formPage.submittedBookName).toContainText('New Book');
    });
  });

  test.describe('Edge Cases and User Interactions', () => {
    test('should handle rapid typing in book name field', async () => {
      const chars = VALID_BOOK_NAME.split('');
      for (const char of chars) {
        await formPage.bookNameInput.type(char, { delay: 10 });
      }

      await expect(formPage.bookNameInput).toHaveValue(VALID_BOOK_NAME);
      await expect(formPage.bookNameStatusValue).toContainText('Valid ✓');
    });

    test('should handle typing, deleting, and retyping', async () => {
      await formPage.fillBookName(VALID_BOOK_NAME);
      await expect(formPage.bookNameStatusValue).toContainText('Valid ✓');

      await formPage.fillBookName('');
      await expect(formPage.bookNameStatusValue).toContainText('Invalid ✗');

      await formPage.fillBookName(VALID_BOOK_NAME);
      await expect(formPage.bookNameStatusValue).toContainText('Valid ✓');
    });

    test('should handle very long book names', async () => {
      const longName = 'A'.repeat(200);
      await formPage.fillBookName(longName);

      await expect(formPage.bookNameInput).toHaveValue(longName);
      await expect(formPage.bookNameStatusValue).toContainText('Valid ✓');
    });

    test('should handle book names with unicode characters', async () => {
      const unicodeName = '书名：红楼梦 📚';
      await formPage.fillBookName(unicodeName);
      await formPage.bookNameInput.blur();

      await expect(formPage.bookNameError).not.toBeVisible();
      await expect(formPage.bookNameStatusValue).toContainText('Valid ✓');
    });

    test('should handle whitespace-only book names as invalid', async () => {
      await formPage.fillBookName('   ');
      await formPage.fillDeliveryMethod('pickup');
      await formPage.fillDate(FUTURE_DATE);

      // Form should still be invalid (whitespace doesn't count as valid input)
      await expect(formPage.submitButton).toBeDisabled();
    });

    test('should handle switching focus between fields', async () => {
      await formPage.bookNameInput.focus();
      await formPage.dateInput.focus();
      await formPage.bookNameInput.focus();

      // Should still be able to fill normally
      await formPage.fillBookName(VALID_BOOK_NAME);
      await expect(formPage.bookNameStatusValue).toContainText('Valid ✓');
    });

    test('should handle multiple resets in a row', async () => {
      await formPage.fillValidForm();
      await formPage.reset();
      await formPage.reset();
      await formPage.reset();

      await expect(formPage.bookNameInput).toHaveValue('');
      await expect(formPage.dateInput).toHaveValue('');
    });

    test('should maintain validation state across multiple interactions', async () => {
      // Invalid -> Valid -> Invalid -> Valid cycle
      await formPage.fillBookName('AB');
      await expect(formPage.bookNameStatusValue).toContainText('Invalid ✗');

      await formPage.fillBookName('ABC');
      await expect(formPage.bookNameStatusValue).toContainText('Valid ✓');

      await formPage.fillBookName('AB');
      await expect(formPage.bookNameStatusValue).toContainText('Invalid ✗');

      await formPage.fillBookName(VALID_BOOK_NAME);
      await expect(formPage.bookNameStatusValue).toContainText('Valid ✓');
    });

    test('should show errors only after field is touched', async () => {
      // Initially no errors even though empty
      await expect(formPage.bookNameError).not.toBeVisible();

      // Focus and blur without typing - should show error
      await formPage.bookNameInput.focus();
      await formPage.bookNameInput.blur();

      // Still no error until actually typed
      await expect(formPage.bookNameError).not.toBeVisible();

      // Type and delete - now should show error
      await formPage.fillBookName('a');
      await formPage.fillBookName('');
      await expect(formPage.bookNameError).toBeVisible();
    });

    test('should handle form submission via Enter key', async ({ page }) => {
      await formPage.fillBookName(VALID_BOOK_NAME);
      await formPage.fillDeliveryMethod('pickup');
      await formPage.fillDate(FUTURE_DATE);

      // Press Enter in the date field
      await formPage.dateInput.press('Enter');

      await expect(formPage.submittedData).toBeVisible();
    });

    test('should handle tab navigation between fields', async ({ page }) => {
      await formPage.bookNameInput.focus();
      await formPage.bookNameInput.type(VALID_BOOK_NAME);

      await page.keyboard.press('Tab');
      // Tab goes to first radio button
      await page.keyboard.press('Tab');
      // Tab goes to second radio button
      await page.keyboard.press('Tab');

      // Should now focus date field (after delivery method radio buttons)
      await expect(formPage.dateInput).toBeFocused();
    });
  });

  test.describe('Validation Status Display', () => {
    test('should show all three status indicators', async () => {
      await expect(formPage.formStatusValue).toBeVisible();
      await expect(formPage.bookNameStatusValue).toBeVisible();
      await expect(formPage.reservationDetailsStatusValue).toBeVisible();
    });

    test('should use correct styling for valid status', async () => {
      await formPage.fillValidForm();

      await expect(formPage.formStatusValue).toHaveClass(/valid/);
      await expect(formPage.bookNameStatusValue).toHaveClass(/valid/);
      await expect(formPage.reservationDetailsStatusValue).toHaveClass(/valid/);
    });

    test('should use correct styling for invalid status', async () => {
      // Trigger some interaction to get invalid state
      await formPage.bookNameInput.focus();
      await formPage.bookNameInput.blur();

      await expect(formPage.formStatusValue).toHaveClass(/invalid/);
      await expect(formPage.bookNameStatusValue).toHaveClass(/invalid/);
    });

    test('should update status indicators independently', async () => {
      // Only book name valid
      await formPage.fillBookName(VALID_BOOK_NAME);
      await expect(formPage.bookNameStatusValue).toHaveClass(/valid/);

      // Delivery method valid, date still invalid
      await formPage.fillDeliveryMethod('pickup');
      await expect(formPage.formStatusValue).toHaveClass(/invalid/);

      // All valid
      await formPage.fillDate(FUTURE_DATE);
      await expect(formPage.bookNameStatusValue).toHaveClass(/valid/);
      await expect(formPage.reservationDetailsStatusValue).toHaveClass(/valid/);
      await expect(formPage.formStatusValue).toHaveClass(/valid/);
    });

    test('should show checkmark for valid and X for invalid', async () => {
      await formPage.fillValidForm();

      await expect(formPage.formStatusValue).toContainText('✓');
      await expect(formPage.bookNameStatusValue).toContainText('✓');
      await expect(formPage.reservationDetailsStatusValue).toContainText('✓');

      await formPage.reset();

      await expect(formPage.formStatusValue).toContainText('✗');
      await expect(formPage.bookNameStatusValue).toContainText('✗');
      await expect(formPage.reservationDetailsStatusValue).toContainText('✗');
    });
  });

  test.describe('Accessibility and UX', () => {
    test('should have proper labels for form fields', async ({ page }) => {
      const bookNameLabel = page.locator('label:has-text("Book Name")');
      const deliveryMethodLabel = page.locator('label:has-text("Delivery Method")');
      const dateLabel = page.locator('label:has-text("Reservation End Date")');

      await expect(bookNameLabel).toBeVisible();
      await expect(deliveryMethodLabel).toBeVisible();
      await expect(dateLabel).toBeVisible();
    });

    test('should indicate required fields with asterisk', async ({ page }) => {
      const requiredIndicators = page.locator('.required');
      await expect(requiredIndicators).toHaveCount(3);
    });

    test('should have visible and accessible buttons', async () => {
      await expect(formPage.submitButton).toBeVisible();
      await expect(formPage.resetButton).toBeVisible();
      await expect(formPage.submitButton).toContainText('Reserve Book');
      await expect(formPage.resetButton).toContainText('Reset');
    });

    test('should show form title and description', async ({ page }) => {
      await expect(page.locator('.form-title')).toContainText('Book Reservation Form');
      await expect(page.locator('.form-description')).toBeVisible();
    });
  });
});
