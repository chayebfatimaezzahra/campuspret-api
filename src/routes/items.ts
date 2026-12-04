import { Router } from 'express';
import type { Prisma } from '../generated/prisma/client.ts';
import { prisma } from '../db.ts';
import { AppError, notFound } from '../lib/errors.ts';
import { toItemDto, toLoanDto } from '../lib/dto.ts';
import { canUserBorrow, computeDueAt, MAX_ACTIVE_LOANS } from '../lib/loan-rules.ts';
import { requireAuth, requireRole } from '../middleware/auth.ts';
import { idParamSchema, itemInputSchema, listQuerySchema } from '../schemas.ts';

export const itemsRouter = Router();

const withActiveLoans = {
  loans: { where: { returnedAt: null }, select: { id: true, dueAt: true } },
} as const;

itemsRouter.get('/', async (req, res) => {
  const { category, q, page, limit } = listQuerySchema.parse(req.query);
  const where: Prisma.ItemWhereInput = {};
  if (category) where.category = category;
  if (q) where.name = { contains: q, mode: 'insensitive' };
  const [total, items] = await prisma.$transaction([
    prisma.item.count({ where }),
    prisma.item.findMany({
      where, include: withActiveLoans, orderBy: { name: 'asc' },
      skip: (page - 1) * limit, take: limit,
    }),
  ]);
  res.json({ data: items.map(toItemDto), total, page, limit });
});

itemsRouter.get('/:id', async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const item = await prisma.item.findUnique({ where: { id }, include: withActiveLoans });
  if (!item) throw notFound('Objet');
  res.json(toItemDto(item));
});

itemsRouter.post('/', requireAuth, requireRole('ADMIN'), async (req, res) => {
  const body = itemInputSchema.parse(req.body);
  const item = await prisma.item.create({ data: body, include: withActiveLoans });
  res.status(201).location(`/api/v1/items/${item.id}`).json(toItemDto(item));
});

itemsRouter.post('/:id/loans', requireAuth, async (req, res) => {
  const { id: itemId } = idParamSchema.parse(req.params);
  const userId = req.user!.id;
  const loan = await prisma.$transaction(async (tx) => {
    const item = await tx.item.findUnique({ where: { id: itemId }, include: withActiveLoans });
    if (!item) throw notFound('Objet');
    if (item.loans.length > 0) throw new AppError(409, 'ITEM_UNAVAILABLE', 'Cet objet est déjà emprunté');
    const activeCount = await tx.loan.count({ where: { userId, returnedAt: null } });
    if (!canUserBorrow(activeCount)) throw new AppError(409, 'LOAN_LIMIT', `Vous avez déjà ${MAX_ACTIVE_LOANS} prêts en cours`);
   const createdAt = new Date();

return tx.loan.create({
  data: {
    userId,
    itemId,
    createdAt,
    dueAt: computeDueAt(createdAt),
  },
  include: { item: true },
});
  });
  res.status(201).json(toLoanDto(loan));
});
