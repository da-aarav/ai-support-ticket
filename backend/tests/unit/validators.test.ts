import {
  createTicketSchema,
  updateTicketSchema,
  loginSchema,
  createCommentSchema,
  listTicketsQuerySchema,
} from '../../src/validators/schemas';

describe('createTicketSchema', () => {
  test('accepts a valid ticket', () => {
    const parsed = createTicketSchema.parse({
      title: 'Bug',
      description: 'Something broke',
      priority: 'High',
      assignedTo: 2,
    });
    expect(parsed.title).toBe('Bug');
  });

  test('rejects empty title', () => {
    expect(() =>
      createTicketSchema.parse({ title: '', description: 'x', priority: 'Low' })
    ).toThrow();
  });

  test('rejects invalid priority', () => {
    expect(() =>
      createTicketSchema.parse({ title: 'x', description: 'y', priority: 'Urgent' })
    ).toThrow();
  });

  test('allows omitting assignedTo', () => {
    const parsed = createTicketSchema.parse({
      title: 'x',
      description: 'y',
      priority: 'Low',
    });
    expect(parsed.assignedTo).toBeUndefined();
  });
  test('rejects unknown fields such as status (strict)', () => {
    expect(() =>
      createTicketSchema.parse({
        title: 'x',
        description: 'y',
        priority: 'Low',
        status: 'Open',
      })
    ).toThrow();
  });
});

describe('updateTicketSchema', () => {
  test('rejects empty object (no fields)', () => {
    expect(() => updateTicketSchema.parse({})).toThrow();
  });

  test('accepts a single field', () => {
    expect(updateTicketSchema.parse({ priority: 'Medium' })).toEqual({ priority: 'Medium' });
  });

  test('rejects status on general update (strict)', () => {
    expect(() => updateTicketSchema.parse({ status: 'Resolved' })).toThrow();
  });
});

describe('loginSchema', () => {
  test('rejects invalid email', () => {
    expect(() => loginSchema.parse({ email: 'nope', password: 'x' })).toThrow();
  });
});

describe('createCommentSchema', () => {
  test('rejects empty message', () => {
    expect(() => createCommentSchema.parse({ message: '   ' })).toThrow();
  });
});

describe('listTicketsQuerySchema', () => {
  test('coerces assignedTo to number', () => {
    const parsed = listTicketsQuerySchema.parse({ assignedTo: '3' });
    expect(parsed.assignedTo).toBe(3);
  });

  test('rejects invalid sortBy', () => {
    expect(() => listTicketsQuerySchema.parse({ sortBy: 'nope' })).toThrow();
  });
});
