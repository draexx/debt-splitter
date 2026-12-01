import type {
  Expense,
  Participant,
  ParticipantBalance,
  SettlementTransaction,
} from '../types/ledger';

const toCents = (value: number): number => Math.round(value * 100);
const fromCents = (value: number): number => value / 100;
const roundCents = (value: number): number => fromCents(toCents(value));

function splitInCents(amount: number, participantsCount: number): number[] {
  const amountInCents = toCents(amount);
  const baseShare = Math.floor(amountInCents / participantsCount);
  const remainder = amountInCents % participantsCount;

  return Array.from(
    { length: participantsCount },
    (_, index) => baseShare + (index < remainder ? 1 : 0),
  );
}

export function calculateBalances(
  participants: Participant[],
  expenses: Expense[],
): ParticipantBalance[] {
  const participantIds = new Set(participants.map(({ id }) => id));
  const paidMap = new Map(participants.map(({ id }) => [id, 0]));
  const shareMap = new Map(participants.map(({ id }) => [id, 0]));

  for (const expense of expenses) {
    if (
      !Number.isFinite(expense.amount) ||
      expense.amount <= 0 ||
      expense.splitAmongIds.length === 0 ||
      !participantIds.has(expense.paidById)
    ) {
      continue;
    }

    const validSplitIds = expense.splitAmongIds.filter(
      (id, index, ids) => participantIds.has(id) && ids.indexOf(id) === index,
    );
    if (validSplitIds.length === 0) continue;

    const amountInCents = toCents(expense.amount);
    paidMap.set(
      expense.paidById,
      (paidMap.get(expense.paidById) ?? 0) + amountInCents,
    );

    const shares = splitInCents(expense.amount, validSplitIds.length);
    validSplitIds.forEach((memberId, index) => {
      const memberShare = shares[index] ?? 0;
      shareMap.set(memberId, (shareMap.get(memberId) ?? 0) + memberShare);
    });
  }

  return participants.map((participant) => {
    const totalPaidInCents = paidMap.get(participant.id) ?? 0;
    const totalShareInCents = shareMap.get(participant.id) ?? 0;

    return {
      participantId: participant.id,
      name: participant.name,
      totalPaid: fromCents(totalPaidInCents),
      totalShare: fromCents(totalShareInCents),
      netBalance: fromCents(totalPaidInCents - totalShareInCents),
    };
  });
}

export function simplifyDebts(
  balances: ParticipantBalance[],
): SettlementTransaction[] {
  const debtors = balances
    .filter(({ netBalance }) => toCents(netBalance) < 0)
    .map(({ participantId, name, netBalance }) => ({
      id: participantId,
      name,
      remainingCents: Math.abs(toCents(netBalance)),
    }))
    .sort((a, b) => b.remainingCents - a.remainingCents);

  const creditors = balances
    .filter(({ netBalance }) => toCents(netBalance) > 0)
    .map(({ participantId, name, netBalance }) => ({
      id: participantId,
      name,
      remainingCents: toCents(netBalance),
    }))
    .sort((a, b) => b.remainingCents - a.remainingCents);

  const transactions: SettlementTransaction[] = [];
  let debtorIndex = 0;
  let creditorIndex = 0;

  while (debtorIndex < debtors.length && creditorIndex < creditors.length) {
    const debtor = debtors[debtorIndex];
    const creditor = creditors[creditorIndex];
    if (!debtor || !creditor) break;

    const settledCents = Math.min(
      debtor.remainingCents,
      creditor.remainingCents,
    );

    if (settledCents > 0) {
      transactions.push({
        fromId: debtor.id,
        fromName: debtor.name,
        toId: creditor.id,
        toName: creditor.name,
        amount: fromCents(settledCents),
      });
    }

    debtor.remainingCents -= settledCents;
    creditor.remainingCents -= settledCents;

    if (debtor.remainingCents === 0) debtorIndex += 1;
    if (creditor.remainingCents === 0) creditorIndex += 1;
  }

  return transactions;
}

export function getLedgerTotal(expenses: Expense[]): number {
  return roundCents(
    expenses.reduce(
      (sum, expense) =>
        Number.isFinite(expense.amount) && expense.amount > 0
          ? sum + expense.amount
          : sum,
      0,
    ),
  );
}
