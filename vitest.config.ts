import { defineConfig } from 'vitest/config';

const isCI = process.env.GITHUB_ACTIONS === 'true';
const testDb = isCI
  ? 'postgresql://campus:campus-ci@localhost:5432/campuspret_test'
  : (process.env.DATABASE_URL ?? 'postgresql://campus:campus-dev@localhost:5432/campuspret_test');

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'unit',
          include: ['tests/unit/**/*.test.ts'],
          env: { JWT_SECRET: 'secret-de-test' },
        },
      },
      {
        test: {
          name: 'integration',
          include: ['tests/integration/**/*.test.ts'],
          env: {
            DATABASE_URL: testDb,
            JWT_SECRET: 'secret-de-test',
            CORS_ORIGINS: 'http://localhost:5173',
          },
          globalSetup: './tests/integration/global-setup.ts',
          fileParallelism: false,
          hookTimeout: 60_000,
        },
      },
    ],
  },
});