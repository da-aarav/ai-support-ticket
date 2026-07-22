import {
  canTransition,
  assertTransition,
  isValidStatus,
  STATUSES,
} from '../../src/services/stateMachine';
import type { TicketStatus } from '../../src/utils/serializers';

const ALLOWED: [TicketStatus, TicketStatus][] = [
  ['Open', 'In Progress'],
  ['In Progress', 'Resolved'],
  ['Resolved', 'Closed'],
  ['Open', 'Cancelled'],
  ['In Progress', 'Cancelled'],
];

describe('state machine - allowed transitions', () => {
  test.each(ALLOWED)('allows %s -> %s', (from, to) => {
    expect(canTransition(from, to)).toBe(true);
    expect(assertTransition(from, to)).toBe(to);
  });
});

describe('state machine - rejected transitions', () => {
  const rejected: [TicketStatus, TicketStatus][] = [];
  for (const from of STATUSES) {
    for (const to of STATUSES) {
      if (from === to) continue;
      const isAllowed = ALLOWED.some(([f, t]) => f === from && t === to);
      if (!isAllowed) rejected.push([from, to]);
    }
  }

  test.each(rejected)('rejects %s -> %s with 400', (from, to) => {
    expect(canTransition(from, to)).toBe(false);
    try {
      assertTransition(from, to);
      throw new Error('expected assertTransition to throw');
    } catch (err) {
      const apiErr = err as { statusCode: number; message: string };
      expect(apiErr.statusCode).toBe(400);
      expect(apiErr.message).toContain('Invalid status transition');
    }
  });

  test('rejects identity transition (same status)', () => {
    expect(() => assertTransition('Open', 'Open')).toThrow(/Invalid status transition/);
  });

  test('rejects unknown status value', () => {
    expect(() => assertTransition('Open', 'Frozen')).toThrow(/Invalid status value/);
    expect(isValidStatus('Frozen')).toBe(false);
  });
});
