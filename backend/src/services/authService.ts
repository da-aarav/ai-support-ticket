import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import * as userService from './userService';
import { ApiError } from '../utils/ApiError';
import { serializeUser, type UserDto } from '../utils/serializers';

export async function login(
  email: string,
  password: string
): Promise<{ token: string; user: UserDto }> {
  const user = await userService.findByEmail(email);
  const hash =
    user?.password_hash ||
    '$2a$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinva';
  const ok = await bcrypt.compare(password, hash);

  if (!user || !ok) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const token = jwt.sign(
    { sub: user.id, name: user.name, email: user.email, role: user.role },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn } as jwt.SignOptions
  );

  return { token, user: serializeUser(user) };
}
