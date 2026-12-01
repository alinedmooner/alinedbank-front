import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/**
 * Root component of the customer banking application.
 *
 * It only hosts the router outlet; the application shell is composed around it.
 */
@Component({
  selector: 'ab-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
