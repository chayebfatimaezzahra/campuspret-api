export const MAX_ACTIVE_LOANS = 2;
export const LOAN_DURATION_DAYS = 7;

export function canUserBorrow(activeLoansCount: number): boolean {
  return activeLoansCount < MAX_ACTIVE_LOANS;
}

export function computeDueAt(from: Date = new Date()): Date {
  return new Date(from.getTime() + LOAN_DURATION_DAYS * 86_400_000);
}