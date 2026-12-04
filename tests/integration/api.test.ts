
// Tests d'intégration : parcours complet emprunt/retour.
import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import argon2 from 'argon2';
import { createApp } from '../../src/app.ts';
import { prisma } from '../../src/db.ts';

const app = createApp();
const api = '/api/v1';

const bearer = (token: string) => ({
  Authorization: `Bearer ${token}`,
});

let adminToken = '';
let leaToken = '';
let yanisToken = '';
let itemId = 0;
let item2Id = 0;
let item3Id = 0;
let loanId = 0;

beforeAll(async () => {
  await prisma.loan.deleteMany();
  await prisma.item.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await argon2.hash('Campus2026!');

  // Création de l'administrateur.
  await prisma.user.create({
    data: {
      email: 'admin@test.example',
      name: 'Admin',
      role: 'ADMIN',
      passwordHash,
    },
  });

  // Création des deux étudiants.
  await prisma.user.create({
    data: {
      email: 'lea@test.example',
      name: 'Léa',
      role: 'STUDENT',
      passwordHash,
    },
  });

  await prisma.user.create({
    data: {
      email: 'yanis@test.example',
      name: 'Yanis',
      role: 'STUDENT',
      passwordHash,
    },
  });

  // Création des trois objets nécessaires aux tests.
  const item = await prisma.item.create({
    data: {
      name: 'MacBook Pro',
      category: 'LAPTOP',
    },
  });
  itemId = item.id;

  const item2 = await prisma.item.create({
    data: {
      name: 'Appareil photo',
      category: 'CAMERA',
    },
  });
  item2Id = item2.id;

  const item3 = await prisma.item.create({
    data: {
      name: 'Casque audio',
      category: 'AUDIO',
    },
  });
  item3Id = item3.id;

  // Connexion des trois utilisateurs.
  const login = (email: string) =>
    request(app)
      .post(`${api}/auth/login`)
      .send({
        email,
        password: 'Campus2026!',
      });

  adminToken = (await login('admin@test.example')).body.accessToken;
  leaToken = (await login('lea@test.example')).body.accessToken;
  yanisToken = (await login('yanis@test.example')).body.accessToken;
});

describe('Objets', () => {
  it('POST /items par un administrateur → 201', async () => {
    const res = await request(app)
      .post(`${api}/items`)
      .set(bearer(adminToken))
      .send({
        name: 'iPad Admin',
        category: 'LAPTOP',
      });

    expect(res.status).toBe(201);
    expect(res.body.name).toBe('iPad Admin');
  });

  it('POST /items par un étudiant → 403', async () => {
    const res = await request(app)
      .post(`${api}/items`)
      .set(bearer(leaToken))
      .send({
        name: 'iPad',
        category: 'LAPTOP',
      });

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('GET /items/:id répond 200 avec available=true', async () => {
    const res = await request(app).get(`${api}/items/${itemId}`);

    expect(res.status).toBe(200);
    expect(res.body.available).toBe(true);
  });
});

describe('Prêts — les cas du TP', () => {
  it('POST /items/:id/loans par un étudiant → 201', async () => {
    const res = await request(app)
      .post(`${api}/items/${itemId}/loans`)
      .set(bearer(leaToken));

    expect(res.status).toBe(201);

    loanId = res.body.id;

    const due = new Date(res.body.dueAt).getTime();
    const created = new Date(res.body.createdAt).getTime();

    expect(due - created).toBe(7 * 86_400_000);
  });

  it('POST /items/:id/loans sur le même objet → 409 ITEM_UNAVAILABLE', async () => {
    const res = await request(app)
      .post(`${api}/items/${itemId}/loans`)
      .set(bearer(yanisToken));

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('ITEM_UNAVAILABLE');
  });

  it('POST /loans/:id/return par un autre étudiant → 403', async () => {
    const res = await request(app)
      .post(`${api}/loans/${loanId}/return`)
      .set(bearer(yanisToken));

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('Un étudiant ayant déjà 2 prêts ne peut pas emprunter un troisième objet → 409 LOAN_LIMIT', async () => {
    // Deuxième emprunt de Léa.
    const secondLoan = await request(app)
      .post(`${api}/items/${item2Id}/loans`)
      .set(bearer(leaToken));

    expect(secondLoan.status).toBe(201);

    // Tentative d'un troisième emprunt.
    const thirdLoan = await request(app)
      .post(`${api}/items/${item3Id}/loans`)
      .set(bearer(leaToken));

    expect(thirdLoan.status).toBe(409);
    expect(thirdLoan.body.error.code).toBe('LOAN_LIMIT');
    expect(thirdLoan.body.error.message).toBe(
      'Vous avez déjà 2 prêts en cours'
    );
  });
});

