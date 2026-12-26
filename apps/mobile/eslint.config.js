// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    files: ['**/*.test.ts'],
    rules: {
      // bun:test lo resuelve el runtime de Bun, no Node ni TypeScript.
      'import/no-unresolved': ['error', { ignore: ['^bun:test$'] }],
    },
  },
  {
    ignores: ['dist/*', 'dist-web/*', 'android/*', '.expo/*'],
  },
]);
