import type {
  CurrencyCode,
  Expense,
  LedgerState,
  Participant,
} from '../types/ledger';

const CURRENCIES = new Set<CurrencyCode>(['BOB', 'USD', 'EUR']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isParticipant(value: unknown): value is Participant {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    typeof value.name === 'string' &&
    value.name.trim().length > 0
  );
}

function isExpense(value: unknown): value is Expense {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    typeof value.description === 'string' &&
    value.description.trim().length > 0 &&
    typeof value.amount === 'number' &&
    Number.isFinite(value.amount) &&
    value.amount > 0 &&
    typeof value.paidById === 'string' &&
    Array.isArray(value.splitAmongIds) &&
    value.splitAmongIds.length > 0 &&
    value.splitAmongIds.every((id) => typeof id === 'string') &&
    typeof value.createdAt === 'number' &&
    Number.isFinite(value.createdAt)
  );
}

export function isLedgerState(value: unknown): value is LedgerState {
  if (
    !isRecord(value) ||
    typeof value.title !== 'string' ||
    typeof value.currency !== 'string' ||
    !CURRENCIES.has(value.currency as CurrencyCode) ||
    !Array.isArray(value.participants) ||
    !value.participants.every(isParticipant) ||
    !Array.isArray(value.expenses) ||
    !value.expenses.every(isExpense)
  ) {
    return false;
  }

  const participantIds = new Set(value.participants.map(({ id }) => id));
  if (participantIds.size !== value.participants.length) return false;

  return value.expenses.every(
    (expense) =>
      participantIds.has(expense.paidById) &&
      expense.splitAmongIds.every((id) => participantIds.has(id)),
  );
}

export function encodeLedgerToUrl(
  state: LedgerState,
  currentUrl = window.location.href,
): string {
  const bytes = new TextEncoder().encode(JSON.stringify(state));
  const binString = Array.from(bytes, (byte) => String.fromCodePoint(byte)).join(
    '',
  );
  const base64 = btoa(binString)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const url = new URL(currentUrl);
  url.searchParams.set('state', base64);
  return url.toString();
}

export function decodeLedgerFromUrl(
  search = window.location.search,
): LedgerState | null {
  try {
    const raw = new URLSearchParams(search).get('state');
    if (!raw) return null;

    const base64 = raw.replace(/-/g, '+').replace(/_/g, '/');
    const paddedBase64 = base64.padEnd(
      Math.ceil(base64.length / 4) * 4,
      '=',
    );
    const binString = atob(paddedBase64);
    const bytes = Uint8Array.from(
      binString,
      (character) => character.codePointAt(0) ?? 0,
    );
    const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes));

    return isLedgerState(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
