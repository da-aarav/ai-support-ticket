import { Request, Response, NextFunction } from 'express';
import * as commentService from '../services/commentService';

export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const comments = await commentService.listByTicket(Number(req.params.id));
    res.status(200).json(comments);
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { message } = req.body as { message: string };
    const comment = await commentService.createComment(
      Number(req.params.id),
      message,
      req.user!.id
    );
    res.status(201).json(comment);
  } catch (err) {
    next(err);
  }
}
