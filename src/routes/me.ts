import { Router } from 'express';
import { prisma } from '../db.ts';
import { toLoanDto } from '../lib/dto.ts';
import { requireAuth } from '../middleware/auth.ts';

export const meRouter = Router();

meRouter.get('/loans', requireAuth, async (req, res) => {
  const loans = await prisma.loan.findMany({
    where: { userId: req.user!.id },
    include: { item: true },
    orderBy: [{ returnedAt: 'asc' }, { dueAt: 'asc' }],
  });
  res.json(loans.map(toLoanDto));
});