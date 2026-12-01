import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/**
 * Root component of the customer banking application.
 *
 * It renders the accessible page skeleton: a skip link as the first focusable element and a
 * programmatically focusable `main` landmark that hosts the router outlet, so keyboard and
 * screen reader users can bypass repeated navigation (WCAG 2.4.1).
 */
@Component({
  selector: 'ab-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
