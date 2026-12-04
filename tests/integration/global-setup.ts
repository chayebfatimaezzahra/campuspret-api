import { execSync } from 'node:child_process';

export default function setup() {
  const isCI = process.env.GITHUB_ACTIONS === 'true';
  const url = isCI
    ? 'postgresql://campus:campus-ci@localhost:5432/campuspret_test'
    : (process.env.DATABASE_URL ?? 'postgresql://campus:campus-dev@localhost:5432/campuspret_test');
    
  execSync('npx prisma migrate reset --force', {
    env: { ...process.env, DATABASE_URL: url },
    stdio: 'inherit',
  });
}