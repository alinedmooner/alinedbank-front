/**
 * ESLint configuration restricted to Angular HTML templates.
 *
 * TypeScript is linted by oxlint (see `.oxlintrc.json`). oxlint cannot parse Angular templates,
 * so ESLint runs only on `*.html` files with the angular-eslint template parser, where the
 * accessibility rules required for WCAG 2.2 AA live.
 */
import angular from 'angular-eslint';

export default [
  {
    // Only Angular templates are linted here; oxlint owns every script file.
    ignores: [
      'dist/**',
      'coverage/**',
      '.angular/**',
      'node_modules/**',
      '**/src/index.html',
      '**/*.{js,mjs,cjs,ts,mts,cts}',
    ],
  },
  ...[...angular.configs.templateRecommended, ...angular.configs.templateAccessibility].map(
    (config) => Object.assign({}, config, { files: ['**/*.html'] }),
  ),
  {
    files: ['**/*.html'],
    rules: {
      '@angular-eslint/template/prefer-control-flow': 'error',
      '@angular-eslint/template/prefer-self-closing-tags': 'error',
      '@angular-eslint/template/prefer-ngsrc': 'error',
      '@angular-eslint/template/no-any': 'error',
      // [style.x] bindings go through CSSOM and are allowed by a strict CSP; literal style attributes are not.
      '@angular-eslint/template/no-inline-styles': ['error', { allowBindToStyle: true }],
      '@angular-eslint/template/no-interpolation-in-attributes': 'error',
      '@angular-eslint/template/button-has-type': 'error',
      '@angular-eslint/template/prefer-static-string-properties': 'error',
      '@angular-eslint/template/no-duplicate-attributes': 'error',
      '@angular-eslint/template/attributes-order': 'error',
      '@angular-eslint/template/no-positive-tabindex': 'error',
      // ab-icon-button's required `label` input becomes the button's aria-label.
      '@angular-eslint/template/elements-content': ['error', { allowList: ['label'] }],
      '@angular-eslint/template/i18n': [
        'error',
        { checkId: false, checkText: true, checkAttributes: false, ignoreTags: ['ab-icon'] },
      ],
    },
  },
];
