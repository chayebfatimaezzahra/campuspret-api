import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import type { Role } from '../generated/prisma/client.ts';
import { AppError } from '../lib/errors.ts';

export interface AuthUser { id: number; role: Role; }

declare global {
  namespace Express {
    interface Request { user?: AuthUser; }
  }
}

function jwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('Variable JWT_SECRET non définie');
  return secret;
}

export function signAccessToken(user: AuthUser): string {
  return jwt.sign({ role: user.role }, jwtSecret(), {
    subject: String(user.id), algorithm: 'HS256', expiresIn: '1h',
  });
}

export const requireAuth: RequestHandler = (req, _res, next) => {
  const header = req.get('Authorization');
  if (!header || !header.startsWith('Bearer ')) throw new AppError(401, 'UNAUTHORIZED', 'Jeton d’accès manquant');
  const token = header.slice('Bearer '.length).trim();
  try {
    const payload = jwt.verify(token, jwtSecret(), { algorithms: ['HS256'] });
    if (typeof payload === 'string' || !payload.sub || !payload.role) throw new AppError(401, 'UNAUTHORIZED', 'Jeton invalide');
    req.user = { id: Number(payload.sub), role: payload.role as Role };
    next();
  } catch (e) {
    if (e instanceof AppError) throw e;
    throw new AppError(401, 'UNAUTHORIZED', 'Jeton d’accès invalide ou expiré');
  }
};

export function requireRole(...roles: Role[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.user) throw new AppError(401, 'UNAUTHORIZED', 'Authentification requise');
    if (!roles.includes(req.user.role)) throw new AppError(403, 'FORBIDDEN', 'Rôle insuffisant');
    next();
  };
}