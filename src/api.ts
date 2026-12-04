import type { Item, Loan, Page } from './types';

const API_URL = 'http://localhost:3000/api/v1';

export async function login(email: string, password: string) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  if (!res.ok) throw new Error('Erreur de connexion');
  return res.json();
}

export async function getItems(): Promise<Page<Item>> {
  const res = await fetch(`${API_URL}/items`);
  return res.json();
}

export async function getMyLoans(token: string): Promise<Loan[]> {
  const res = await fetch(`${API_URL}/me/loans`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.json();
}

export async function borrowItem(itemId: number, token: string) {
  const res = await fetch(`${API_URL}/items/${itemId}/loans`, {
    method: 'POST', headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error.message);
  }
  return res.json();
}

export async function returnLoan(loanId: number, token: string) {
  const res = await fetch(`${API_URL}/loans/${loanId}/return`, {
    method: 'POST', headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error.message);
  }
  return res.json();
}