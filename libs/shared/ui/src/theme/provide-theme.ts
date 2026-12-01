import type { EnvironmentProviders } from '@angular/core';
import { inject, makeEnvironmentProviders, provideAppInitializer } from '@angular/core';
import { ThemeStore } from './theme-store';

/**
 * Registers the colour theme for an application.
 *
 * Instantiates {@link ThemeStore} during application initialisation so the root element carries
 * the right `data-theme` before the first view renders, instead of waiting for a component to
 * inject the store.
 *
 * @returns Environment providers to add to the application configuration.
 * @pattern Provider factory (`provideX()`), the Angular convention for opt-in features.
 * @example
 * ```ts
 * export const appConfig: ApplicationConfig = { providers: [provideTheme()] };
 * ```
 */
export function provideTheme(): EnvironmentProviders {
  return makeEnvironmentProviders([provideAppInitializer(() => void inject(ThemeStore))]);
}
