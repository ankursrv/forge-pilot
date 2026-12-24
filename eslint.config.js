/* eslint.config.js */
import tseslint from 'typescript-eslint';
import prettier from 'eslint-plugin-prettier';
import perfectionist from 'eslint-plugin-perfectionist';

export default [
  ...tseslint.configs.recommended,
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      parser: require.resolve('@typescript-eslint/parser'),
      parserOptions: {
        project: true,
      },
    },
    plugins: {
      perfectionist,
      prettier,
    },
    rules: {
      'perfectionist/sort-imports': ['error', { groups: ['builtin', 'external', 'internal', 'unknown'] }],
      'prettier/prettier': 'error',
      'no-console': process.env.NODE_ENV === 'production' ? 'error' : 'warn',
      'no-debugger': 'error',
    },
  },
  {
    ignores: ['node_modules/', 'dist/', 'dist-electron/', '.git/', '*.log'],
  },
];
