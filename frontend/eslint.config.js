import js from '@eslint/js';
import pluginVue from 'eslint-plugin-vue';
import globals from 'globals';
import prettierConfig from 'eslint-config-prettier';

export default [
  { ignores: ['dist/', 'coverage/'] },
  js.configs.recommended,
  ...pluginVue.configs['flat/recommended'],
  {
    files: ['**/*.{js,vue}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.browser,
    },
    rules: {
      complexity: ['error', 10],
      'max-lines-per-function': ['error', 50],
    },
  },
  {
    // Mỗi component Vue không quá 300 dòng
    files: ['**/*.vue'],
    rules: { 'max-lines': ['error', 300] },
  },
  {
    files: ['vite.config.js', 'eslint.config.js'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['src/**/*.test.js'],
    rules: { 'max-lines-per-function': 'off' },
  },
  prettierConfig,
];
