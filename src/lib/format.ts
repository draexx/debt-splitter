import type { CurrencyCode, Participant } from '../types/ledger';

export const CURRENCY_LABELS: Record<CurrencyCode, string> = {
  BOB: 'Bs · BOB',
  USD: '$ · USD',
  EUR: '€ · EUR',
};

export function formatCurrency(amount: number, currency: CurrencyCode): string {
  return new Intl.NumberFormat('es-BO', {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function findParticipantName(
  participants: Participant[],
  participantId: string,
): string {
  return (
    participants.find(({ id }) => id === participantId)?.name ??
    'Participante'
  );
}
