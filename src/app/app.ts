import { Component, ChangeDetectionStrategy } from '@angular/core';
import { BookReservationFormComponent } from './components/book-reservation-form/book-reservation-form.component';

@Component({
  imports: [BookReservationFormComponent],
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<app-book-reservation-form />',
  styles: [
    `
      :host {
        display: block;
        min-height: 100vh;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      }
    `,
  ],
})
export class App {
  protected title = 'demo-reactive-forms';
}
