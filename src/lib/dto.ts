import type { Item, Loan, User } from '../generated/prisma/client.ts';

type ItemWithLoans = Item & { loans: Array<{ id: number; dueAt: Date }> };
type LoanWithItem = Loan & { item: Item };

export function toUserDto(u: User) {
  return { id: u.id, email: u.email, name: u.name, role: u.role, createdAt: u.createdAt.toISOString() };
}

export function toItemDto(it: ItemWithLoans) {
  const active = it.loans[0];
  return {
    id: it.id, name: it.name, category: it.category,
    available: !active,
    currentDueAt: active ? active.dueAt.toISOString() : null,
  };
}

export function toLoanDto(l: LoanWithItem) {
  return {
    id: l.id, userId: l.userId, itemId: l.itemId,
    dueAt: l.dueAt.toISOString(),
    returnedAt: l.returnedAt ? l.returnedAt.toISOString() : null,
    createdAt: l.createdAt.toISOString(),
    item: { id: l.item.id, name: l.item.name, category: l.item.category },
  };
}