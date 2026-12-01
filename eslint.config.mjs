import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import playwright from 'eslint-plugin-playwright';
import prettier from 'eslint-config-prettier';

export default tseslint.config(
  { ignores: ['node_modules', 'playwright-report', 'test-results', 'blob-report', '.auth'] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    files: ['tests/**/*.ts'],
    ...playwright.configs['flat/recommended'],
    rules: {
      ...playwright.configs['flat/recommended'].rules,
      // Assertions live in page objects / the Element wrapper, so specs often have none inline.
      'playwright/expect-expect': 'off',
      'playwright/no-wait-for-timeout': 'error',
      'playwright/no-force-option': 'error',
      'playwright/no-skipped-test': ['error', { allowConditional: true }],
    },
  },
  {
    files: ['src/**/*.ts', 'tests/**/*.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: "CallExpression[callee.property.name='waitForTimeout']",
          message: 'Hard waits are banned. Wait on a locator, URL or response instead.',
        },
      ],
    },
  },
  {
    // Selectors belong in page objects only.
    files: ['tests/**/*.ts'],
    rules: {
      'no-restricted-properties': [
        'error',
        { object: 'page', property: 'locator', message: 'Selectors live in page objects.' },
        { object: 'page', property: 'getByTestId', message: 'Selectors live in page objects.' },
        { object: 'page', property: 'getByRole', message: 'Selectors live in page objects.' },
        { object: 'page', property: 'getByText', message: 'Selectors live in page objects.' },
      ],
    },
  },
  {
    files: ['scripts/**/*.mjs'],
    languageOptions: { globals: { process: 'readonly', console: 'readonly' } },
  },
  prettier,
);
