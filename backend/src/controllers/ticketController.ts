import { Request, Response, NextFunction } from 'express';
import * as ticketService from '../services/ticketService';
import type { CreateTicketInput, UpdateTicketInput, TicketFilters } from '../services/ticketService';

export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const tickets = await ticketService.listTickets(req.query as TicketFilters);
    res.status(200).json(tickets);
  } catch (err) {
    next(err);
  }
}

export async function getOne(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const ticket = await ticketService.getById(Number(req.params.id));
    res.status(200).json(ticket);
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const ticket = await ticketService.createTicket(req.body as CreateTicketInput, req.user!.id);
    res.status(201).json(ticket);
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const ticket = await ticketService.updateTicket(
      Number(req.params.id),
      req.body as UpdateTicketInput,
      req.user!.id
    );
    res.status(200).json(ticket);
  } catch (err) {
    next(err);
  }
}

export async function updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { status } = req.body as { status: string };
    const ticket = await ticketService.updateStatus(
      Number(req.params.id),
      status,
      req.user!.id
    );
    res.status(200).json(ticket);
  } catch (err) {
    next(err);
  }
}
