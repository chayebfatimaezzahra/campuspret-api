// Routes /api/v1/loans : retour d'un prêt (seul l'emprunteur peut rendre).
import { Router } from 'express';
import { prisma } from '../db.ts';
import { AppError, notFound } from '../lib/errors.ts';
import { toLoanDto } from '../lib/dto.ts';
import { requireAuth } from '../middleware/auth.ts';
import { idParamSchema } from '../schemas.ts';

export const loansRouter = Router();

// Retour : seul l'emprunteur, 403 sinon (l'utilisateur EST authentifié,
// mais la règle métier lui interdit cette action).
loansRouter.post('/:id/return', requireAuth, async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const loan = await prisma.loan.findUnique({
    where: { id },
    include: { item: true },
  });
  if (!loan) throw notFound('Prêt');

  if (loan.userId !== req.user!.id) {
    throw new AppError(403, 'FORBIDDEN', 'Seul l’emprunteur peut rendre cet objet');
  }

  if (loan.returnedAt !== null) {
    throw new AppError(409, 'LOAN_ALREADY_RETURNED', 'Ce prêt est déjà rendu');
  }

  const updated = await prisma.loan.update({
    where: { id },
    data: { returnedAt: new Date() },
    include: { item: true },
  });
  res.json(toLoanDto(updated));
});