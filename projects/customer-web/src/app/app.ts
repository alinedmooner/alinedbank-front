import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastRegion } from '@ab/shared/ui';

/**
 * Root component of the customer banking application.
 *
 * Renders what every page shares: the skip link as the first focusable element (WCAG 2.4.1),
 * the routed page, and the single toast region. Each page provides the `main#main` landmark the
 * skip link targets, either through the application shell or on its own (sign-in).
 */
@Component({
  selector: 'ab-root',
  imports: [RouterOutlet, ToastRegion],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
