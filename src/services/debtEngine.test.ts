import { describe, expect, it } from 'vitest';
import type { ParticipantBalance } from '../types/ledger';
import { calculateBalances, getLedgerTotal, simplifyDebts } from './debtEngine';

const participants = [
  { id: 'a', name: 'Ana' },
  { id: 'b', name: 'Bruno' },
  { id: 'c', name: 'Carla' },
];

describe('calculateBalances', () => {
  it('distributes indivisible cents without losing the expense total', () => {
    const balances = calculateBalances(participants, [
      {
        id: 'expense-1',
        description: 'Café',
        amount: 10,
        paidById: 'a',
        splitAmongIds: ['a', 'b', 'c'],
        createdAt: 1,
      },
    ]);

    expect(balances).toEqual([
      {
        participantId: 'a',
        name: 'Ana',
        totalPaid: 10,
        totalShare: 3.34,
        netBalance: 6.66,
      },
      {
        participantId: 'b',
        name: 'Bruno',
        totalPaid: 0,
        totalShare: 3.33,
        netBalance: -3.33,
      },
      {
        participantId: 'c',
        name: 'Carla',
        totalPaid: 0,
        totalShare: 3.33,
        netBalance: -3.33,
      },
    ]);
  });

  it('deduplicates split members and skips invalid expenses', () => {
    const balances = calculateBalances(participants, [
      {
        id: 'valid',
        description: 'Taxi',
        amount: 20,
        paidById: 'b',
        splitAmongIds: ['a', 'a', 'missing'],
        createdAt: 1,
      },
      {
        id: 'invalid-payer',
        description: 'Cena',
        amount: 30,
        paidById: 'missing',
        splitAmongIds: ['a'],
        createdAt: 2,
      },
      {
        id: 'invalid-amount',
        description: 'Impuestos',
        amount: -5,
        paidById: 'c',
        splitAmongIds: ['a'],
        createdAt: 3,
      },
    ]);

    expect(balances[0]?.totalShare).toBe(20);
    expect(balances[1]?.totalPaid).toBe(20);
    expect(balances[2]?.totalPaid).toBe(0);
  });
});

describe('simplifyDebts', () => {
  it('settles a graph with the fewest deterministic transfers', () => {
    const balances: ParticipantBalance[] = [
      {
        participantId: 'a',
        name: 'Ana',
        totalPaid: 0,
        totalShare: 5,
        netBalance: -5,
      },
      {
        participantId: 'b',
        name: 'Bruno',
        totalPaid: 0,
        totalShare: 3,
        netBalance: -3,
      },
      {
        participantId: 'c',
        name: 'Carla',
        totalPaid: 8,
        totalShare: 0,
        netBalance: 8,
      },
    ];

    expect(simplifyDebts(balances)).toEqual([
      {
        fromId: 'a',
        fromName: 'Ana',
        toId: 'c',
        toName: 'Carla',
        amount: 5,
      },
      {
        fromId: 'b',
        fromName: 'Bruno',
        toId: 'c',
        toName: 'Carla',
        amount: 3,
      },
    ]);
  });

  it('returns no transfers for balanced participants', () => {
    expect(
      simplifyDebts([
        {
          participantId: 'a',
          name: 'Ana',
          totalPaid: 0,
          totalShare: 0,
          netBalance: 0,
        },
      ]),
    ).toEqual([]);
  });
});

describe('getLedgerTotal', () => {
  it('sums and rounds valid positive expenses', () => {
    expect(
      getLedgerTotal([
        {
          id: 'a',
          description: 'Uno',
          amount: 0.1,
          paidById: 'a',
          splitAmongIds: ['a'],
          createdAt: 1,
        },
        {
          id: 'b',
          description: 'Dos',
          amount: 0.2,
          paidById: 'a',
          splitAmongIds: ['a'],
          createdAt: 2,
        },
      ]),
    ).toBe(0.3);
  });
});
