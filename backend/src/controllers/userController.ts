import { Request, Response, NextFunction } from 'express';
import * as userService from '../services/userService';
import { serializeUser } from '../utils/serializers';

export async function listUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const users = await userService.listUsers();
    res.status(200).json(users.map(serializeUser));
  } catch (err) {
    next(err);
  }
}
