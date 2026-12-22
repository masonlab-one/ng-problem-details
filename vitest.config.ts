import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const source = (path: string): string => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      '@masonlab/ng-problem-details/forms': source('./lib/forms/src/public-api.ts'),
      '@masonlab/ng-problem-details': source('./lib/src/public-api.ts'),
      '@masonlab/problem-details': source('./core/src/public-api.ts'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./test/setup.ts'],
    include: ['lib/**/*.spec.ts', 'core/src/**/*.spec.ts'],
  },
});
