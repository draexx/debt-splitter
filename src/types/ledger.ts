export type CurrencyCode = 'BOB' | 'USD' | 'EUR';

export interface Participant {
  readonly id: string;
  name: string;
}

export interface Expense {
  readonly id: string;
  description: string;
  amount: number;
  paidById: string;
  splitAmongIds: string[];
  createdAt: number;
}

export interface ParticipantBalance {
  participantId: string;
  name: string;
  totalPaid: number;
  totalShare: number;
  netBalance: number;
}

export interface SettlementTransaction {
  fromId: string;
  fromName: string;
  toId: string;
  toName: string;
  amount: number;
}

export interface LedgerState {
  title: string;
  currency: CurrencyCode;
  participants: Participant[];
  expenses: Expense[];
}
