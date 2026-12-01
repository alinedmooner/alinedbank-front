import type { ApplicationConfig } from '@angular/core';
import { provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { sessionExpiryInterceptor } from '@ab/shared/auth';
import { provideApi } from '@ab/shared/data-access';
import { provideTheme } from '@ab/shared/ui';
import { mockProviders } from '../mocks';
import { routes } from './app.routes';

/**
 * Root providers of the customer banking application.
 *
 * The application is zoneless (the Angular 22 default), so no zone.js provider is registered.
 * `mockProviders` is empty in production and adapts the app to the mock API in development.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideApi({ interceptors: [sessionExpiryInterceptor] }),
    provideTheme(),
    ...mockProviders,
  ],
};
