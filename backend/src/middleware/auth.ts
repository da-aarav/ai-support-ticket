import { z } from 'zod';
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { ApiError } from '../utils/ApiError';

const authTokenSchema = z.object({
  sub: z.coerce.number().int().positive(),
  name: z.string().min(1),
  email: z.string().email(),
  role: z.string().min(1),
});

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    next(ApiError.unauthorized('Missing or malformed Authorization header'));
    return;
  }

  try {
    const decoded = jwt.verify(token, config.jwt.secret);
    if (typeof decoded === 'string') {
      next(ApiError.unauthorized('Invalid or expired token'));
      return;
    }
    const payload = authTokenSchema.parse(decoded);
    req.user = {
      id: payload.sub,
      name: payload.name,
      email: payload.email,
      role: payload.role,
    };
    next();
  } catch {
    next(ApiError.unauthorized('Invalid or expired token'));
  }
}
