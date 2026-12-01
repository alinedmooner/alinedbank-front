import { DOCUMENT } from '@angular/common';
import {
  DestroyRef,
  Injectable,
  InjectionToken,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';

/** Colour theme actually applied to the page, as understood by the design system. */
export type Theme = 'light' | 'dark';

/** Theme chosen by the user; `system` follows the operating system setting. */
export type ThemePreference = Theme | 'system';

/** Minimal storage contract the store needs; `localStorage` satisfies it. */
export type ThemeStorage = Pick<Storage, 'getItem' | 'setItem'>;

/** Storage key under which the theme preference is persisted. */
export const THEME_STORAGE_KEY = 'ab.theme';

/** Media query that reports whether the operating system prefers a dark colour scheme. */
const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)';

/** Every accepted preference value, used to validate what comes back from storage. */
const PREFERENCES: ReadonlySet<string> = new Set<ThemePreference>(['light', 'dark', 'system']);

/**
 * Storage used to persist the theme preference.
 *
 * Defaults to the browser's `localStorage`, or `null` where there is none. A theme is a UI
 * preference, not financial data, so local persistence is acceptable here.
 *
 * @pattern Dependency injection token, so tests and server rendering can substitute it.
 */
export const THEME_STORAGE = new InjectionToken<ThemeStorage | null>('THEME_STORAGE', {
  providedIn: 'root',
  factory: () => {
    try {
      return inject(DOCUMENT).defaultView?.localStorage ?? null;
    } catch {
      return null;
    }
  },
});

/**
 * Type guard that tells whether an arbitrary value is a valid {@link ThemePreference}.
 *
 * @param value - Value to check, typically read from storage.
 * @returns `true` when the value is one of `light`, `dark` or `system`.
 */
function isThemePreference(value: unknown): value is ThemePreference {
  return typeof value === 'string' && PREFERENCES.has(value);
}

/**
 * Holds the user's colour theme preference and applies the resolved theme to the page.
 *
 * The Alined Labs design system switches every token with a `data-theme` attribute on an
 * ancestor; this store keeps `data-theme` on the root element in sync with the preference and,
 * while the preference is `system`, with the operating system's `prefers-color-scheme`.
 * Storage failures (private browsing, disabled storage) are ignored: the theme still works for
 * the session.
 *
 * @pattern Observer: signals derive the theme from the preference and the system setting, and an
 * effect projects it onto the DOM.
 */
@Injectable({ providedIn: 'root' })
export class ThemeStore {
  /** Document whose root element receives the `data-theme` attribute. */
  private readonly document = inject(DOCUMENT);

  /** Storage for the preference, or `null` when unavailable. */
  private readonly storage = inject(THEME_STORAGE);

  /** Writable preference; exposed read-only through {@link preference}. */
  private readonly preferenceState = signal<ThemePreference>(this.readStoredPreference());

  /** Whether the operating system currently prefers a dark colour scheme. */
  private readonly systemPrefersDark = signal(false);

  /** The preference chosen by the user. */
  readonly preference = this.preferenceState.asReadonly();

  /** The theme applied to the page after resolving `system`. */
  readonly theme = computed<Theme>(() => {
    const preference = this.preferenceState();
    if (preference !== 'system') {
      return preference;
    }
    return this.systemPrefersDark() ? 'dark' : 'light';
  });

  /** Subscribes to system changes and starts projecting the theme onto the root element. */
  constructor() {
    this.watchSystemScheme();
    effect(() => {
      this.document.documentElement.setAttribute('data-theme', this.theme());
    });
  }

  /**
   * Changes the theme preference and persists it.
   *
   * @param preference - `light`, `dark`, or `system` to follow the operating system.
   */
  setPreference(preference: ThemePreference): void {
    this.preferenceState.set(preference);
    try {
      this.storage?.setItem(THEME_STORAGE_KEY, preference);
    } catch {
      // Persisting is best effort; the preference still applies for this session.
    }
  }

  /**
   * Reads the persisted preference, falling back to `system` when it is missing, invalid or
   * storage cannot be read.
   *
   * @returns The stored preference or `system`.
   */
  private readStoredPreference(): ThemePreference {
    try {
      const stored = this.storage?.getItem(THEME_STORAGE_KEY);
      return isThemePreference(stored) ? stored : 'system';
    } catch {
      return 'system';
    }
  }

  /**
   * Mirrors the operating system colour scheme into {@link systemPrefersDark} and removes the
   * listener when the injector is destroyed. Does nothing where `matchMedia` is unavailable.
   */
  private watchSystemScheme(): void {
    const view = this.document.defaultView;
    if (typeof view?.matchMedia !== 'function') {
      return;
    }
    const query = view.matchMedia(DARK_SCHEME_QUERY);
    this.systemPrefersDark.set(query.matches);

    const onChange = (event: Pick<MediaQueryListEvent, 'matches'>): void => {
      this.systemPrefersDark.set(event.matches);
    };
    query.addEventListener('change', onChange);
    inject(DestroyRef).onDestroy(() => query.removeEventListener('change', onChange));
  }
}
