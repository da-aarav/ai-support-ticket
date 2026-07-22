import { PRIORITIES } from './constants';
import type { Priority } from './types';

/** Client-side rules mirroring backend zod schemas (create/update ticket). */
export type FieldErrors = Partial<Record<string, string>>;

export function validateTicketFields(input: {
  title: string;
  description: string;
  priority: string;
}): FieldErrors {
  const errors: FieldErrors = {};
  const title = input.title.trim();
  const description = input.description.trim();

  if (!title) errors.title = 'title is required';
  else if (title.length > 200) errors.title = 'title must be at most 200 chars';

  if (!description) errors.description = 'description is required';

  if (!(PRIORITIES as readonly string[]).includes(input.priority)) {
    errors.priority = `priority must be one of: ${PRIORITIES.join(', ')}`;
  }

  return errors;
}

export function validateCommentMessage(message: string): FieldErrors {
  if (!message.trim()) return { message: 'message is required' };
  return {};
}

export function validateLogin(email: string, password: string): FieldErrors {
  const errors: FieldErrors = {};
  if (!email.trim()) errors.email = 'A valid email is required';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.email = 'A valid email is required';
  }
  if (!password) errors.password = 'password is required';
  return errors;
}

export function isPriority(value: string): value is Priority {
  return (PRIORITIES as readonly string[]).includes(value);
}
