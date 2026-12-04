export interface Item { id: number; name: string; category: string; available: boolean; currentDueAt: string | null; }
export interface Loan { id: number; userId: number; itemId: number; dueAt: string; returnedAt: string | null; item: Item; }
export interface Page<T> { data: T[]; total: number; }