import { test, expect } from '@playwright/test';

/**
 * Form Events Analysis Tests
 *
 * These tests track and analyze all form events to understand:
 * 1. Event propagation from child to parent forms
 * 2. Event ordering and frequency
 * 3. Potential issues with the BaseSubForm implementation
 * 4. Value and status change patterns
 */

test.describe('Form Events Analysis', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should track all events when changing book name field', async ({ page }) => {
    const events: any[] = [];

    // Inject event tracking script
    await page.evaluate(() => {
      const form = (window as any).ng.getComponent(
        document.querySelector('app-book-reservation-form')
      ).form;

      const bookNameControl = form.get('bookName');
      const reservationDetailsControl = form.get('reservationDetails');

      // Track parent form events
      form.valueChanges.subscribe((value: any) => {
        (window as any).events.push({
          type: 'valueChanges',
          source: 'parentForm',
          value: JSON.parse(JSON.stringify(value)),
          timestamp: Date.now()
        });
      });

      form.statusChanges.subscribe((status: string) => {
        (window as any).events.push({
          type: 'statusChanges',
          source: 'parentForm',
          status,
          timestamp: Date.now()
        });
      });

      // Track book name control events
      bookNameControl.valueChanges.subscribe((value: any) => {
        (window as any).events.push({
          type: 'valueChanges',
          source: 'bookNameControl',
          value,
          timestamp: Date.now()
        });
      });

      bookNameControl.statusChanges.subscribe((status: string) => {
        (window as any).events.push({
          type: 'statusChanges',
          source: 'bookNameControl',
          status,
          timestamp: Date.now()
        });
      });

      // Track reservation details control events
      reservationDetailsControl.valueChanges.subscribe((value: any) => {
        (window as any).events.push({
          type: 'valueChanges',
          source: 'reservationDetailsControl',
          value: JSON.parse(JSON.stringify(value || {})),
          timestamp: Date.now()
        });
      });

      reservationDetailsControl.statusChanges.subscribe((status: string) => {
        (window as any).events.push({
          type: 'statusChanges',
          source: 'reservationDetailsControl',
          status,
          timestamp: Date.now()
        });
      });

      (window as any).events = [];
    });

    // Change the book name field
    const bookNameInput = page.locator('input[type="text"]');
    await bookNameInput.clear();
    await bookNameInput.fill('New Book Title');

    // Wait a bit for all events to fire
    await page.waitForTimeout(100);

    // Collect events
    const collectedEvents = await page.evaluate(() => (window as any).events);

    console.log('\n=== Book Name Change Events ===');
    console.log(JSON.stringify(collectedEvents, null, 2));
    console.log(`Total events fired: ${collectedEvents.length}\n`);

    // Assertions
    expect(collectedEvents.length).toBeGreaterThan(0);
    expect(collectedEvents.some((e: any) => e.source === 'bookNameControl')).toBe(true);
    expect(collectedEvents.some((e: any) => e.source === 'parentForm')).toBe(true);
  });

  test('should track all events when changing delivery method', async ({ page }) => {
    await page.evaluate(() => {
      const form = (window as any).ng.getComponent(
        document.querySelector('app-book-reservation-form')
      ).form;

      const reservationDetailsControl = form.get('reservationDetails');

      // Get the internal form from the CVA sub-form
      const subFormComponent = (window as any).ng.getComponent(
        document.querySelector('app-reservation-details-sub-form')
      );
      const subForm = subFormComponent.form;
      const deliveryMethodControl = subForm.get('deliveryMethod');

      (window as any).events = [];

      // Track parent form
      form.valueChanges.subscribe((value: any) => {
        (window as any).events.push({
          type: 'valueChanges',
          source: 'parentForm',
          value: JSON.parse(JSON.stringify(value)),
          timestamp: Date.now()
        });
      });

      form.statusChanges.subscribe((status: string) => {
        (window as any).events.push({
          type: 'statusChanges',
          source: 'parentForm',
          status,
          timestamp: Date.now()
        });
      });

      // Track reservation details control (CVA wrapper)
      reservationDetailsControl.valueChanges.subscribe((value: any) => {
        (window as any).events.push({
          type: 'valueChanges',
          source: 'reservationDetailsControl (CVA)',
          value: JSON.parse(JSON.stringify(value || {})),
          timestamp: Date.now()
        });
      });

      reservationDetailsControl.statusChanges.subscribe((status: string) => {
        (window as any).events.push({
          type: 'statusChanges',
          source: 'reservationDetailsControl (CVA)',
          status,
          timestamp: Date.now()
        });
      });

      // Track sub-form internal form
      subForm.valueChanges.subscribe((value: any) => {
        (window as any).events.push({
          type: 'valueChanges',
          source: 'subForm (internal)',
          value: JSON.parse(JSON.stringify(value)),
          timestamp: Date.now()
        });
      });

      subForm.statusChanges.subscribe((status: string) => {
        (window as any).events.push({
          type: 'statusChanges',
          source: 'subForm (internal)',
          status,
          timestamp: Date.now()
        });
      });

      // Track delivery method control
      deliveryMethodControl.valueChanges.subscribe((value: any) => {
        (window as any).events.push({
          type: 'valueChanges',
          source: 'deliveryMethodControl',
          value,
          timestamp: Date.now()
        });
      });

      deliveryMethodControl.statusChanges.subscribe((status: string) => {
        (window as any).events.push({
          type: 'statusChanges',
          source: 'deliveryMethodControl',
          status,
          timestamp: Date.now()
        });
      });
    });

    // Change delivery method
    await page.locator('input[type="radio"][value="delivery"]').click();
    await page.waitForTimeout(100);

    const collectedEvents = await page.evaluate(() => (window as any).events);

    console.log('\n=== Delivery Method Change Events ===');
    console.log(JSON.stringify(collectedEvents, null, 2));
    console.log(`Total events fired: ${collectedEvents.length}\n`);

    expect(collectedEvents.length).toBeGreaterThan(0);
  });

  test('should track all events when changing reservation date', async ({ page }) => {
    await page.evaluate(() => {
      const form = (window as any).ng.getComponent(
        document.querySelector('app-book-reservation-form')
      ).form;

      const reservationDetailsControl = form.get('reservationDetails');
      const subFormComponent = (window as any).ng.getComponent(
        document.querySelector('app-reservation-details-sub-form')
      );
      const subForm = subFormComponent.form;
      const dateControl = subForm.get('reservationDate');

      (window as any).events = [];

      // Track all levels
      form.valueChanges.subscribe((value: any) => {
        (window as any).events.push({
          type: 'valueChanges',
          source: 'parentForm',
          value: JSON.parse(JSON.stringify(value)),
          timestamp: Date.now()
        });
      });

      reservationDetailsControl.valueChanges.subscribe((value: any) => {
        (window as any).events.push({
          type: 'valueChanges',
          source: 'reservationDetailsControl (CVA)',
          value: JSON.parse(JSON.stringify(value || {})),
          timestamp: Date.now()
        });
      });

      subForm.valueChanges.subscribe((value: any) => {
        (window as any).events.push({
          type: 'valueChanges',
          source: 'subForm (internal)',
          value: JSON.parse(JSON.stringify(value)),
          timestamp: Date.now()
        });
      });

      dateControl.valueChanges.subscribe((value: any) => {
        (window as any).events.push({
          type: 'valueChanges',
          source: 'reservationDateControl',
          value,
          timestamp: Date.now()
        });
      });
    });

    // Change date
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateString = tomorrow.toISOString().split('T')[0];

    await page.locator('input[type="date"]').fill(dateString);
    await page.waitForTimeout(100);

    const collectedEvents = await page.evaluate(() => (window as any).events);

    console.log('\n=== Reservation Date Change Events ===');
    console.log(JSON.stringify(collectedEvents, null, 2));
    console.log(`Total events fired: ${collectedEvents.length}\n`);

    expect(collectedEvents.length).toBeGreaterThan(0);
  });

  test('should track all events during form reset', async ({ page }) => {
    await page.evaluate(() => {
      const form = (window as any).ng.getComponent(
        document.querySelector('app-book-reservation-form')
      ).form;

      const bookNameControl = form.get('bookName');
      const reservationDetailsControl = form.get('reservationDetails');

      (window as any).events = [];

      form.valueChanges.subscribe((value: any) => {
        (window as any).events.push({
          type: 'valueChanges',
          source: 'parentForm',
          value: JSON.parse(JSON.stringify(value)),
          timestamp: Date.now()
        });
      });

      form.statusChanges.subscribe((status: string) => {
        (window as any).events.push({
          type: 'statusChanges',
          source: 'parentForm',
          status,
          timestamp: Date.now()
        });
      });

      bookNameControl.valueChanges.subscribe((value: any) => {
        (window as any).events.push({
          type: 'valueChanges',
          source: 'bookNameControl',
          value,
          timestamp: Date.now()
        });
      });

      reservationDetailsControl.valueChanges.subscribe((value: any) => {
        (window as any).events.push({
          type: 'valueChanges',
          source: 'reservationDetailsControl',
          value: JSON.parse(JSON.stringify(value || {})),
          timestamp: Date.now()
        });
      });
    });

    // First modify the form
    await page.locator('input[type="text"]').fill('Modified Book');
    await page.waitForTimeout(50);

    // Clear events from modification
    await page.evaluate(() => { (window as any).events = []; });

    // Now reset the form
    await page.locator('button[type="button"]:has-text("Clear")').click();
    await page.waitForTimeout(100);

    const collectedEvents = await page.evaluate(() => (window as any).events);

    console.log('\n=== Form Reset (Clear) Events ===');
    console.log(JSON.stringify(collectedEvents, null, 2));
    console.log(`Total events fired: ${collectedEvents.length}\n`);

    expect(collectedEvents.length).toBeGreaterThan(0);
  });

  test('should track all events during reset to defaults', async ({ page }) => {
    await page.evaluate(() => {
      const form = (window as any).ng.getComponent(
        document.querySelector('app-book-reservation-form')
      ).form;

      const bookNameControl = form.get('bookName');
      const reservationDetailsControl = form.get('reservationDetails');
      const subFormComponent = (window as any).ng.getComponent(
        document.querySelector('app-reservation-details-sub-form')
      );
      const subForm = subFormComponent.form;

      (window as any).events = [];

      // Track parent form
      form.valueChanges.subscribe((value: any) => {
        (window as any).events.push({
          type: 'valueChanges',
          source: 'parentForm',
          value: JSON.parse(JSON.stringify(value)),
          timestamp: Date.now()
        });
      });

      form.statusChanges.subscribe((status: string) => {
        (window as any).events.push({
          type: 'statusChanges',
          source: 'parentForm',
          status,
          timestamp: Date.now()
        });
      });

      // Track book name
      bookNameControl.valueChanges.subscribe((value: any) => {
        (window as any).events.push({
          type: 'valueChanges',
          source: 'bookNameControl',
          value,
          timestamp: Date.now()
        });
      });

      // Track CVA wrapper
      reservationDetailsControl.valueChanges.subscribe((value: any) => {
        (window as any).events.push({
          type: 'valueChanges',
          source: 'reservationDetailsControl (CVA)',
          value: JSON.parse(JSON.stringify(value || {})),
          timestamp: Date.now()
        });
      });

      // Track internal sub-form
      subForm.valueChanges.subscribe((value: any) => {
        (window as any).events.push({
          type: 'valueChanges',
          source: 'subForm (internal)',
          value: JSON.parse(JSON.stringify(value)),
          timestamp: Date.now()
        });
      });
    });

    // Modify the form first
    await page.locator('input[type="text"]').fill('Different Book');
    await page.waitForTimeout(50);

    // Clear events from modification
    await page.evaluate(() => { (window as any).events = []; });

    // Reset to defaults
    await page.locator('button[type="button"]:has-text("Reset to Defaults")').click();
    await page.waitForTimeout(100);

    const collectedEvents = await page.evaluate(() => (window as any).events);

    console.log('\n=== Reset to Defaults Events ===');
    console.log(JSON.stringify(collectedEvents, null, 2));
    console.log(`Total events fired: ${collectedEvents.length}\n`);

    expect(collectedEvents.length).toBeGreaterThan(0);
  });

  test('should analyze event propagation sequence', async ({ page }) => {
    await page.evaluate(() => {
      const form = (window as any).ng.getComponent(
        document.querySelector('app-book-reservation-form')
      ).form;

      const subFormComponent = (window as any).ng.getComponent(
        document.querySelector('app-reservation-details-sub-form')
      );
      const subForm = subFormComponent.form;
      const deliveryMethodControl = subForm.get('deliveryMethod');

      (window as any).events = [];
      let eventId = 0;

      // Track with sequence numbers to see exact order
      deliveryMethodControl.valueChanges.subscribe((value: any) => {
        (window as any).events.push({
          id: ++eventId,
          type: 'valueChanges',
          source: 'deliveryMethodControl',
          level: 1,
          value,
          timestamp: Date.now()
        });
      });

      deliveryMethodControl.statusChanges.subscribe((status: string) => {
        (window as any).events.push({
          id: ++eventId,
          type: 'statusChanges',
          source: 'deliveryMethodControl',
          level: 1,
          status,
          timestamp: Date.now()
        });
      });

      subForm.valueChanges.subscribe((value: any) => {
        (window as any).events.push({
          id: ++eventId,
          type: 'valueChanges',
          source: 'subForm (internal)',
          level: 2,
          value: JSON.parse(JSON.stringify(value)),
          timestamp: Date.now()
        });
      });

      subForm.statusChanges.subscribe((status: string) => {
        (window as any).events.push({
          id: ++eventId,
          type: 'statusChanges',
          source: 'subForm (internal)',
          level: 2,
          status,
          timestamp: Date.now()
        });
      });

      form.get('reservationDetails').valueChanges.subscribe((value: any) => {
        (window as any).events.push({
          id: ++eventId,
          type: 'valueChanges',
          source: 'reservationDetailsControl (CVA)',
          level: 3,
          value: JSON.parse(JSON.stringify(value || {})),
          timestamp: Date.now()
        });
      });

      form.get('reservationDetails').statusChanges.subscribe((status: string) => {
        (window as any).events.push({
          id: ++eventId,
          type: 'statusChanges',
          source: 'reservationDetailsControl (CVA)',
          level: 3,
          status,
          timestamp: Date.now()
        });
      });

      form.valueChanges.subscribe((value: any) => {
        (window as any).events.push({
          id: ++eventId,
          type: 'valueChanges',
          source: 'parentForm',
          level: 4,
          value: JSON.parse(JSON.stringify(value)),
          timestamp: Date.now()
        });
      });

      form.statusChanges.subscribe((status: string) => {
        (window as any).events.push({
          id: ++eventId,
          type: 'statusChanges',
          source: 'parentForm',
          level: 4,
          status,
          timestamp: Date.now()
        });
      });
    });

    // Change delivery method
    await page.locator('input[type="radio"][value="delivery"]').click();
    await page.waitForTimeout(100);

    const collectedEvents = await page.evaluate(() => (window as any).events);

    console.log('\n=== Event Propagation Sequence ===');
    console.log('(Level 1 = leaf control, Level 4 = parent form)\n');

    for (const event of collectedEvents) {
      console.log(
        `[${event.id}] Level ${event.level}: ${event.source}.${event.type}` +
        ` ${event.value !== undefined ? `-> ${JSON.stringify(event.value)}` : `-> ${event.status}`}`
      );
    }

    console.log(`\nTotal events: ${collectedEvents.length}`);

    // Analyze the sequence
    const propagationOrder = collectedEvents.map((e: any) => e.level);
    console.log('\nPropagation order by level:', propagationOrder);

    expect(collectedEvents.length).toBeGreaterThan(0);
  });

  test('should detect duplicate or redundant event emissions', async ({ page }) => {
    await page.evaluate(() => {
      const form = (window as any).ng.getComponent(
        document.querySelector('app-book-reservation-form')
      ).form;

      (window as any).events = [];
      (window as any).eventCounts = {
        parentFormValue: 0,
        parentFormStatus: 0,
        cvaValue: 0,
        cvaStatus: 0
      };

      form.valueChanges.subscribe(() => {
        (window as any).eventCounts.parentFormValue++;
        (window as any).events.push({ source: 'parentForm', type: 'valueChanges' });
      });

      form.statusChanges.subscribe(() => {
        (window as any).eventCounts.parentFormStatus++;
        (window as any).events.push({ source: 'parentForm', type: 'statusChanges' });
      });

      form.get('reservationDetails').valueChanges.subscribe(() => {
        (window as any).eventCounts.cvaValue++;
        (window as any).events.push({ source: 'reservationDetailsControl', type: 'valueChanges' });
      });

      form.get('reservationDetails').statusChanges.subscribe(() => {
        (window as any).eventCounts.cvaStatus++;
        (window as any).events.push({ source: 'reservationDetailsControl', type: 'statusChanges' });
      });
    });

    // Perform a single change
    await page.locator('input[type="radio"][value="delivery"]').click();
    await page.waitForTimeout(100);

    const results = await page.evaluate(() => ({
      counts: (window as any).eventCounts,
      totalEvents: (window as any).events.length
    }));

    console.log('\n=== Event Emission Counts (Single Field Change) ===');
    console.log(`Parent form valueChanges: ${results.counts.parentFormValue}`);
    console.log(`Parent form statusChanges: ${results.counts.parentFormStatus}`);
    console.log(`CVA wrapper valueChanges: ${results.counts.cvaValue}`);
    console.log(`CVA wrapper statusChanges: ${results.counts.cvaStatus}`);
    console.log(`Total events: ${results.totalEvents}\n`);

    // Check if there are excessive emissions (more than expected)
    if (results.counts.parentFormValue > 2) {
      console.log('⚠️  WARNING: Parent form valueChanges emitted more than twice for a single field change');
    }
    if (results.counts.cvaValue > 2) {
      console.log('⚠️  WARNING: CVA wrapper valueChanges emitted more than twice for a single field change');
    }

    expect(results.totalEvents).toBeGreaterThan(0);
  });
});
