import { describe, expect, it } from 'vitest';
import type { LedgerState } from '../types/ledger';
import {
  decodeLedgerFromUrl,
  encodeLedgerToUrl,
  isLedgerState,
} from './urlCodec';

const ledger: LedgerState = {
  title: 'Viaje a Ñandú',
  currency: 'USD',
  participants: [{ id: 'ana', name: 'Ana María' }],
  expenses: [
    {
      id: 'expense',
      description: 'Café ☕',
      amount: 12.5,
      paidById: 'ana',
      splitAmongIds: ['ana'],
      createdAt: 123,
    },
  ],
};

describe('URL codec', () => {
  it('round-trips Unicode ledger state through a URL-safe parameter', () => {
    const url = encodeLedgerToUrl(ledger, 'https://example.com/?source=test');
    const encoded = new URL(url).searchParams.get('state');

    expect(url).toContain('source=test');
    expect(encoded).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(decodeLedgerFromUrl(new URL(url).search)).toEqual(ledger);
  });

  it('rejects malformed and structurally invalid state', () => {
    expect(decodeLedgerFromUrl('?state=not-valid-base64!')).toBeNull();
    expect(
      isLedgerState({
        ...ledger,
        expenses: [
          {
            ...ledger.expenses[0],
            paidById: 'missing',
          },
        ],
      }),
    ).toBe(false);
  });
});
