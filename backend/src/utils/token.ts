import jwt from 'jsonwebtoken';
import { ENV } from '../config/env.js';
import { UserRole } from '../shared/types/index.js';

export interface TokenPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export function signAccessToken(payload: TokenPayload): string {
  return jwt.sign(payload, ENV.JWT_SECRET, { expiresIn: '7d' });
}

export function verifyAccessToken(token: string): TokenPayload {
  return jwt.verify(token, ENV.JWT_SECRET) as TokenPayload;
}
