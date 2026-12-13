import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true, //si pones true en tsconfig.json debe tener "types": ["node","vitest/globals"],
    environment: 'node',
    setupFiles: ['./src/tests/setup.ts'], //indico que use las variables de entorno de test
    include: ['tests/**/*.test.ts', 'src/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
    },
  },
});
