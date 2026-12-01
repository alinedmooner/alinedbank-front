import type { ApplicationConfig } from '@angular/core';
import { provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideApi } from '@ab/shared/data-access';
import { provideTheme } from '@ab/shared/ui';
import { routes } from './app.routes';

/**
 * Root providers of the customer banking application.
 *
 * The application is zoneless (the Angular 22 default), so no zone.js provider is registered.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideApi(),
    provideTheme(),
  ],
};
