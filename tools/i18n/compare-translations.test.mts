import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { compareTranslations, placeholders } from './compare-translations.mts';

describe('placeholders', () => {
  it('lists the ICU and element placeholders of a message, sorted', () => {
    assert.deepEqual(
      placeholders(
        'You will be signed out in {$START_TAG_STRONG}{$INTERPOLATION}{$CLOSE_TAG_STRONG} seconds.',
      ),
      ['{$CLOSE_TAG_STRONG}', '{$INTERPOLATION}', '{$START_TAG_STRONG}'],
    );
    assert.deepEqual(placeholders('Sign in'), []);
  });
});

describe('compareTranslations', () => {
  const source = {
    'signIn.action': 'Sign in',
    'home.greeting': 'Hello, {$INTERPOLATION}.',
    'shell.signOut': 'Sign out',
  };

  it('accepts a complete translation', () => {
    const report = compareTranslations(source, {
      'signIn.action': 'Iniciar sesión',
      'home.greeting': 'Hola, {$INTERPOLATION}.',
      'shell.signOut': 'Cerrar sesión',
    });

    assert.deepEqual(report, { missing: [], stale: [], placeholderMismatches: [] });
  });

  it('reports missing, stale and empty translations', () => {
    const report = compareTranslations(source, {
      'signIn.action': 'Iniciar sesión',
      'home.greeting': 'Hola, {$INTERPOLATION}.',
      'shell.signOut': '   ',
      'old.message': 'Ya no existe',
    });

    assert.deepEqual(report.missing, ['shell.signOut']);
    assert.deepEqual(report.stale, ['old.message']);
  });

  it('reports translations whose placeholders differ from the source', () => {
    const report = compareTranslations(source, {
      'signIn.action': 'Iniciar sesión',
      'home.greeting': 'Hola.',
      'shell.signOut': 'Cerrar sesión',
    });

    assert.deepEqual(report.placeholderMismatches, ['home.greeting']);
  });
});
