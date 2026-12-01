import { transaction } from '../testing/fixtures';
import { groupTransactions } from './group-transactions';

describe('groupTransactions', () => {
  it('puts pending transactions first, then booked ones by day, keeping their order', () => {
    const groups = groupTransactions(
      [
        transaction({
          id: 'p1',
          status: 'pending',
          bookedAt: null,
          createdAt: '2026-12-01T10:00:00Z',
        }),
        transaction({ id: 'b1', bookedAt: '2026-11-30T18:00:00Z' }),
        transaction({ id: 'b2', bookedAt: '2026-11-30T09:00:00Z' }),
        transaction({ id: 'b3', bookedAt: '2026-11-29T12:00:00Z' }),
      ],
      'UTC',
    );

    expect(groups.map((group) => [group.key, group.items.map((item) => item.id)])).toEqual([
      ['pending', ['p1']],
      ['2026-11-30', ['b1', 'b2']],
      ['2026-11-29', ['b3']],
    ]);
    expect(groups[0]?.pending).toBe(true);
    expect(groups[1]?.date).toBe('2026-11-30');
  });

  it('groups by the calendar day of the given time zone', () => {
    const groups = groupTransactions(
      [transaction({ id: 'late', bookedAt: '2026-11-30T23:30:00Z' })],
      'Europe/Madrid',
    );

    expect(groups[0]?.key).toBe('2026-12-01');
  });

  it('returns no groups for no transactions', () => {
    expect(groupTransactions([], 'UTC')).toEqual([]);
  });
});
