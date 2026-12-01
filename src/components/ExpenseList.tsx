import { ReceiptText, Trash2 } from 'lucide-react';
import { findParticipantName, formatCurrency } from '../lib/format';
import type { CurrencyCode, Expense, Participant } from '../types/ledger';

interface ExpenseListProps {
  expenses: Expense[];
  participants: Participant[];
  currency: CurrencyCode;
  onRemove: (expenseId: string) => void;
}

export function ExpenseList({
  expenses,
  participants,
  currency,
  onRemove,
}: ExpenseListProps) {
  return (
    <section className="panel overflow-hidden" aria-labelledby="expenses-title">
      <div className="flex items-center justify-between border-b border-black/8 px-5 py-5 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="icon-tile bg-[#c9c8ff]">
            <ReceiptText size={18} />
          </span>
          <div>
            <p className="eyebrow">Historial</p>
            <h2 id="expenses-title" className="text-xl font-bold">
              Gastos
            </h2>
          </div>
        </div>
        <span className="count-badge">{expenses.length}</span>
      </div>

      {expenses.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <div className="mx-auto mb-3 grid size-12 place-items-center rounded-2xl bg-black/5 text-black/35">
            <ReceiptText size={22} />
          </div>
          <p className="text-sm font-bold">Aún no hay gastos</p>
          <p className="mt-1 text-xs text-[#7b807d]">
            Registra el primero para comenzar a balancear.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-black/7">
          {[...expenses]
            .sort((a, b) => b.createdAt - a.createdAt)
            .map((expense) => (
              <li
                key={expense.id}
                className="group flex items-center gap-3 px-5 py-4 transition hover:bg-white/45 sm:px-6"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">
                    {expense.description}
                  </p>
                  <p className="mt-1 truncate text-xs text-[#757b76]">
                    Pagó {findParticipantName(participants, expense.paidById)}
                    <span className="mx-1.5">·</span>
                    {expense.splitAmongIds.length}{' '}
                    {expense.splitAmongIds.length === 1 ? 'persona' : 'personas'}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-extrabold tabular-nums">
                  {formatCurrency(expense.amount, currency)}
                </span>
                <button
                  type="button"
                  onClick={() => onRemove(expense.id)}
                  className="rounded-xl p-2 text-black/25 transition hover:bg-red-50 hover:text-red-600"
                  aria-label={`Eliminar ${expense.description}`}
                >
                  <Trash2 size={15} />
                </button>
              </li>
            ))}
        </ul>
      )}
    </section>
  );
}
