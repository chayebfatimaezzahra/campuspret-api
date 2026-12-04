import { defineConfig } from 'prisma/config';

try {
  process.loadEnvFile();
} catch {
  // Pas de .env
}

const isCI = process.env.GITHUB_ACTIONS === 'true';
const dbUrl = isCI
  ? 'postgresql://campus:campus-ci@localhost:5432/campuspret_test'
  : (process.env.DATABASE_URL ?? 'postgresql://campus:campus-dev@localhost:5432/campuspret');

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'node prisma/seed.ts',
  },
  datasource: {
    url: dbUrl,
  },
});