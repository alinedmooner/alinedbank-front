import { DOCUMENT } from '@angular/common';
import { ApplicationInitStatus } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { THEME_STORAGE } from './theme-store';
import { provideTheme } from './provide-theme';

describe('provideTheme', () => {
  afterEach(() => document.documentElement.removeAttribute('data-theme'));

  it('applies the stored theme during application initialisation', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideTheme(),
        { provide: THEME_STORAGE, useValue: { getItem: () => 'dark', setItem: () => {} } },
      ],
    });

    await TestBed.inject(ApplicationInitStatus).donePromise;
    TestBed.tick();

    expect(TestBed.inject(DOCUMENT).documentElement.getAttribute('data-theme')).toBe('dark');
  });
});
