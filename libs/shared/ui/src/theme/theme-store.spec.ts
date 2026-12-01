import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { THEME_STORAGE, THEME_STORAGE_KEY, ThemeStore } from './theme-store';

type Listener = (event: { matches: boolean }) => void;

/** Controllable stand-in for `window.matchMedia('(prefers-color-scheme: dark)')`. */
class FakeColorSchemeQuery {
  private readonly listeners = new Set<Listener>();

  constructor(public matches: boolean) {}

  addEventListener(_type: 'change', listener: Listener): void {
    this.listeners.add(listener);
  }

  removeEventListener(_type: 'change', listener: Listener): void {
    this.listeners.delete(listener);
  }

  emit(matches: boolean): void {
    this.matches = matches;
    for (const listener of this.listeners) {
      listener({ matches });
    }
  }

  get listenerCount(): number {
    return this.listeners.size;
  }
}

class MemoryStorage {
  readonly values = new Map<string, string>();

  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }
}

function setup(options: { systemDark?: boolean; stored?: string; storage?: unknown } = {}) {
  const query = new FakeColorSchemeQuery(options.systemDark ?? false);
  const storage = new MemoryStorage();
  if (options.stored !== undefined) {
    storage.setItem(THEME_STORAGE_KEY, options.stored);
  }

  TestBed.configureTestingModule({
    providers: [{ provide: THEME_STORAGE, useValue: options.storage ?? storage }],
  });
  const document = TestBed.inject(DOCUMENT);
  const view = document.defaultView as Window;
  vi.spyOn(view, 'matchMedia').mockImplementation(() => query as unknown as MediaQueryList);

  const store = TestBed.inject(ThemeStore);
  TestBed.tick();
  return { store, query, storage, root: document.documentElement };
}

describe('ThemeStore', () => {
  beforeAll(() => {
    // jsdom declares matchMedia without implementing it; define it so it can be spied on.
    if (typeof window.matchMedia !== 'function') {
      Object.defineProperty(window, 'matchMedia', {
        configurable: true,
        writable: true,
        value: () => ({
          matches: false,
          addEventListener: () => {},
          removeEventListener: () => {},
        }),
      });
    }
  });

  afterEach(() => {
    document.documentElement.removeAttribute('data-theme');
    vi.restoreAllMocks();
  });

  it('follows the system preference when nothing is stored', () => {
    const { store, root } = setup({ systemDark: false });

    expect(store.preference()).toBe('system');
    expect(store.theme()).toBe('light');
    expect(root.getAttribute('data-theme')).toBe('light');
  });

  it('resolves to dark when the operating system prefers dark', () => {
    const { store, root } = setup({ systemDark: true });

    expect(store.theme()).toBe('dark');
    expect(root.getAttribute('data-theme')).toBe('dark');
  });

  it('reacts to operating system changes while the preference is system', () => {
    const { store, query, root } = setup({ systemDark: false });

    query.emit(true);
    TestBed.tick();

    expect(store.theme()).toBe('dark');
    expect(root.getAttribute('data-theme')).toBe('dark');
  });

  it('lets an explicit preference override the system and persists it', () => {
    const { store, storage, root } = setup({ systemDark: true });

    store.setPreference('light');
    TestBed.tick();

    expect(store.theme()).toBe('light');
    expect(root.getAttribute('data-theme')).toBe('light');
    expect(storage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });

  it('restores a stored preference', () => {
    const { store } = setup({ systemDark: false, stored: 'dark' });

    expect(store.preference()).toBe('dark');
    expect(store.theme()).toBe('dark');
  });

  it('ignores an unknown stored value', () => {
    const { store } = setup({ stored: 'sepia' });

    expect(store.preference()).toBe('system');
  });

  it('keeps working when storage is unavailable or throws', () => {
    const failing = {
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => {
        throw new Error('denied');
      },
    };
    const { store } = setup({ storage: failing });

    expect(() => {
      store.setPreference('dark');
      TestBed.tick();
    }).not.toThrow();
    expect(store.theme()).toBe('dark');
  });

  it('stops listening to the operating system when destroyed', () => {
    const { query } = setup();
    expect(query.listenerCount).toBe(1);

    TestBed.resetTestingModule();

    expect(query.listenerCount).toBe(0);
  });
});
