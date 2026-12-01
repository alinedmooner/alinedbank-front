/**
 * Stylelint configuration for the plain CSS of the workspace.
 *
 * Own styles may only use design tokens (CSS custom properties) for colours, spacing, radii,
 * shadows, typography and motion; literal values are rejected so that the Alined Labs
 * design system stays the single source of truth. The vendored design system under
 * `libs/shared/ui/styles/alined-labs/` is excluded because it is copied verbatim from the
 * upstream package and must stay diff-able against it.
 */
export default {
  extends: ['stylelint-config-standard'],
  plugins: ['stylelint-order', 'stylelint-declaration-strict-value'],
  ignoreFiles: ['dist/**', 'coverage/**', '.angular/**', 'libs/shared/ui/styles/alined-labs/**'],
  rules: {
    'order/order': ['custom-properties', 'declarations', 'rules', 'at-rules'],
    'order/properties-alphabetical-order': true,
    'color-named': 'never',
    'color-no-hex': true,
    'declaration-no-important': true,
    'selector-max-id': 0,
    'selector-max-compound-selectors': 4,
    'max-nesting-depth': 2,
    'selector-class-pattern': [
      '^(al|ab)-[a-z0-9]+(-[a-z0-9]+)*(__[a-z0-9]+(-[a-z0-9]+)*)?(--[a-z0-9]+(-[a-z0-9]+)*)?$',
      { message: 'Use BEM with the al- (design system) or ab- (application) prefix.' },
    ],
    'custom-property-pattern': [
      '^[a-z][a-z0-9]*(-[a-z0-9]+)*$',
      { message: 'Custom properties must be kebab-case.' },
    ],
    'selector-pseudo-element-no-unknown': [true, { ignorePseudoElements: ['ng-deep'] }],
    'selector-pseudo-class-no-unknown': [true, { ignorePseudoClasses: ['host', 'host-context'] }],
    'selector-type-no-unknown': [true, { ignore: ['custom-elements'] }],
    'scale-unlimited/declaration-strict-value': [
      [
        '/color$/',
        'fill',
        'stroke',
        'z-index',
        'font-family',
        'font-size',
        'font-weight',
        'line-height',
        'letter-spacing',
        'box-shadow',
        'border-radius',
        'transition-duration',
        'transition-timing-function',
        'animation-duration',
        'animation-timing-function',
        '/^(margin|padding|gap|row-gap|column-gap)/',
      ],
      {
        ignoreValues: [
          'currentcolor',
          'transparent',
          'inherit',
          'initial',
          'unset',
          'none',
          'auto',
          '0',
          '100%',
        ],
        expandShorthand: true,
        disableFix: true,
      },
    ],
  },
};
