// Test unitaire de la règle « 2 prêts au plus » et de la durée de 7 jours.
import { describe, expect, it } from 'vitest';
import {
  canUserBorrow,
  computeDueAt,
  LOAN_DURATION_DAYS,
} from '../../src/lib/loan-rules.ts';

describe('règle « 2 prêts au plus »', () => {
  it('autorise 0 et 1 prêt en cours, refuse 2 et plus', () => {
    expect(canUserBorrow(0)).toBe(true);
    expect(canUserBorrow(1)).toBe(true);
    expect(canUserBorrow(2)).toBe(false);
    expect(canUserBorrow(3)).toBe(false);
  });
});

describe('durée d’un prêt', () => {
  it('est de 7 jours pile', () => {
    const from = new Date('2026-12-01T10:00:00Z');
    const due = computeDueAt(from);
    expect(due.getTime() - from.getTime()).toBe(LOAN_DURATION_DAYS * 86_400_000);
  });
});