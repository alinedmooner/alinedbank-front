import { DOCUMENT } from '@angular/common';
import { ApplicationInitStatus } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { appConfig } from './app.config';

describe('appConfig', () => {
  afterEach(() => document.documentElement.removeAttribute('data-theme'));

  it('sets a design system theme on the root element at start-up', async () => {
    TestBed.configureTestingModule({ providers: appConfig.providers });

    await TestBed.inject(ApplicationInitStatus).donePromise;
    TestBed.tick();

    expect(TestBed.inject(DOCUMENT).documentElement.getAttribute('data-theme')).toMatch(
      /^(light|dark)$/,
    );
  });
});
