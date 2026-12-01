/**
 * Commit message rules: Conventional Commits (https://www.conventionalcommits.org).
 *
 * Scopes are free-form but should name the library or feature touched, for example
 * `feat(ui): add button component` or `test(payments): cover sca confirmation`.
 */
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'body-max-line-length': [2, 'always', 100],
    'subject-case': [2, 'always', ['lower-case', 'sentence-case']],
  },
};
