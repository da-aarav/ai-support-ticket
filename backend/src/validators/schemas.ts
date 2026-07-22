import { z } from 'zod';
import { STATUSES } from '../services/stateMachine';

export const PRIORITIES = ['Low', 'Medium', 'High'] as const;

export const idParam = z.object({
  id: z.coerce.number().int().positive('id must be a positive integer'),
});

export const loginSchema = z.object({
  email: z.string().trim().email('A valid email is required'),
  password: z.string().min(1, 'password is required'),
});

export const createTicketSchema = z
  .object({
    title: z.string().trim().min(1, 'title is required').max(200, 'title must be at most 200 chars'),
    description: z
      .string()
      .trim()
      .min(1, 'description is required')
      .max(10000, 'description must be at most 10000 chars'),
    priority: z.enum(PRIORITIES, {
      errorMap: () => ({ message: `priority must be one of: ${PRIORITIES.join(', ')}` }),
    }),
    assignedTo: z.number().int().positive().nullable().optional(),
  })
  .strict();

export const updateTicketSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    description: z.string().trim().min(1).max(10000).optional(),
    priority: z
      .enum(PRIORITIES, {
        errorMap: () => ({ message: `priority must be one of: ${PRIORITIES.join(', ')}` }),
      })
      .optional(),
    assignedTo: z.number().int().positive().nullable().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  });

export const updateStatusSchema = z
  .object({
    status: z.enum(STATUSES as [string, ...string[]], {
      errorMap: () => ({ message: `status must be one of: ${STATUSES.join(', ')}` }),
    }),
  })
  .strict();

export const createCommentSchema = z
  .object({
    message: z.string().trim().min(1, 'message is required').max(5000, 'message must be at most 5000 chars'),
  })
  .strict();

export const listTicketsQuerySchema = z.object({
  status: z.enum(STATUSES as [string, ...string[]]).optional(),
  priority: z.enum(PRIORITIES).optional(),
  assignedTo: z.coerce.number().int().positive().optional(),
  q: z.string().trim().min(1).max(200).optional(),
  sortBy: z.enum(['priority', 'assignee', 'createdAt']).optional(),
  order: z.enum(['asc', 'desc']).optional(),
});
