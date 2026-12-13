// @ts-check
import eslint from '@eslint/js';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import prettierConfig from 'eslint-config-prettier';

export default defineConfig(
  // 1. Carpetas ignoradas
  {
    ignores: ['dist/**', 'node_modules/**'],
  },

  // 2. Configuraciones recomendadas base
  eslint.configs.recommended,
  ...tseslint.configs.recommended,

  // 3. Reglas y entorno para Node / Express
  {
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
    rules: {
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      'no-console': 'off',
    },
  },

  // 4. Desactiva reglas de ESLint que chocan con Prettier (siempre al final)
  prettierConfig,
);
