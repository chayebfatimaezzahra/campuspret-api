import '../src/env.ts';
import argon2 from 'argon2';
import { prisma } from '../src/db.ts';
import type { Prisma } from '../src/generated/prisma/client.ts';

const users: Omit<Prisma.UserCreateInput, 'passwordHash'>[] = [
  { email: 'admin@campus.example', name: 'Admin CampusPrêt', role: 'ADMIN' },
  { email: 'lea.martin@campus.example', name: 'Léa Martin', role: 'STUDENT' },
  { email: 'yanis.rahmani@campus.example', name: 'Yanis Rahmani', role: 'STUDENT' },
];

const items: Prisma.ItemCreateInput[] = [
  { name: 'MacBook Pro 14 M3', category: 'LAPTOP' },
  { name: 'ThinkPad X1 Carbon', category: 'LAPTOP' },
  { name: 'Canon EOS R6', category: 'CAMERA' },
  { name: 'Sony A7 IV', category: 'CAMERA' },
  { name: 'Zoom H6', category: 'AUDIO' },
  { name: 'Rode NT-USB+', category: 'AUDIO' },
];

async function main() {
  await prisma.loan.deleteMany();
  await prisma.item.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await argon2.hash('Campus2026!');

  for (const user of users) {
    await prisma.user.create({
      data: { ...user, passwordHash },
    });
  }

  for (const item of items) {
    await prisma.item.create({ data: item });
  }

    console.log("Seed : " + users.length + " utilisateurs, " + items.length + " objets.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());


