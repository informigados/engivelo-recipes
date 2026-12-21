import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['checks/integration/**/*.test.ts'],
    testTimeout: 20_000,
  },
});
