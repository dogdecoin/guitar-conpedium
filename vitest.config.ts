import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['db/tests/**/*.test.ts', 'app/src/**/*.test.ts', 'app/src/**/*.test.tsx'],
    environment: 'node',
    testTimeout: 60_000,
  },
});
