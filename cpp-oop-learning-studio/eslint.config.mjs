import js from '@eslint/js';
import globals from 'globals';
export default [
  { ignores: ['dist/', 'web/derleyici/clang.js'] }, js.configs.recommended,
  { rules: { 'no-empty': ['error', { allowEmptyCatch: true }], 'no-cond-assign': 'off', 'no-control-regex': 'off', 'no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrors: 'none' }] } },
  { files: ['web/*.js'], languageOptions: { sourceType: 'script', globals: { ...globals.browser, claude: 'readonly', Gorsel: 'readonly', Kos: 'readonly' } } },
  { files: ['web/derleyici/*.js', 'pwa/*.js'], languageOptions: { globals: { ...globals.worker, ...globals.serviceworker, __DOSYALAR__: 'readonly' } } },
  { files: ['*.mjs', 'test/*'], languageOptions: { globals: { ...globals.node, ...globals.browser, Kos: 'readonly' } } }
];
