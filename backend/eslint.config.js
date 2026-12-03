const js = require('@eslint/js');
const globals = require('globals');
const prettierConfig = require('eslint-config-prettier');

module.exports = [
  { ignores: ['node_modules/', 'coverage/', 'uploads/', 'tests/tmp-uploads/'] },
  js.configs.recommended,
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'commonjs',
      globals: globals.node,
    },
    rules: {
      complexity: ['error', 10],
      'max-lines-per-function': ['error', 50],
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  {
    // Khối describe() của test thường dài hơn 50 dòng
    files: ['tests/**/*.js'],
    languageOptions: { globals: globals.jest },
    rules: { 'max-lines-per-function': 'off' },
  },
  prettierConfig,
];
