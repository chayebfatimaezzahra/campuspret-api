import { defineConfig } from 'prisma/config';

try {
  process.loadEnvFile();
} catch {
  // Pas de .env : on garde les variables d'environnement existantes.
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'node prisma/seed.ts',
  },
  datasource: {
    url: process.env.DATABASE_URL ?? 'postgresql://campus:campus-dev@localhost:5432/campuspret',
  },
});