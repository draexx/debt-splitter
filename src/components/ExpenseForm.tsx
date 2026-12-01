import { Check, ReceiptText, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import type { CurrencyCode, Expense, Participant } from '../types/ledger';

interface ExpenseFormProps {
  participants: Participant[];
  currency: CurrencyCode;
  onAdd: (expense: Expense) => void;
}

function createId(): string {
  return crypto.randomUUID();
}

function createTimestamp(): number {
  return Date.now();
}

export function ExpenseForm({
  participants,
  currency,
  onAdd,
}: ExpenseFormProps) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paidById, setPaidById] = useState(participants[0]?.id ?? '');
  const [splitAmongIds, setSplitAmongIds] = useState(
    participants.map(({ id }) => id),
  );
  const participantIds = useMemo(
    () => new Set(participants.map(({ id }) => id)),
    [participants],
  );
  const resolvedPaidById = participantIds.has(paidById)
    ? paidById
    : (participants[0]?.id ?? '');
  const resolvedSplitIds = splitAmongIds.filter((id) =>
    participantIds.has(id),
  );

  function toggleParticipant(participantId: string) {
    setSplitAmongIds((current) =>
      current.includes(participantId)
        ? current.filter((id) => id !== participantId)
        : [...current, participantId],
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const numericAmount = Number(amount.replace(',', '.'));
    const cleanDescription = description.trim();
    if (
      !cleanDescription ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0 ||
      !resolvedPaidById ||
      resolvedSplitIds.length === 0
    ) {
      return;
    }

    onAdd({
      id: createId(),
      description: cleanDescription,
      amount: Math.round(numericAmount * 100) / 100,
      paidById: resolvedPaidById,
      splitAmongIds: [...resolvedSplitIds],
      createdAt: createTimestamp(),
    });
    setDescription('');
    setAmount('');
  }

  return (
    <section className="panel p-5 sm:p-6" aria-labelledby="expense-title">
      <div className="mb-6 flex items-center gap-3">
        <span className="icon-tile bg-[#ffc9b8]">
          <ReceiptText size={18} strokeWidth={2.2} />
        </span>
        <div>
          <p className="eyebrow">Registrar</p>
          <h2 id="expense-title" className="text-xl font-bold">
            Nuevo gasto
          </h2>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="field-label" htmlFor="expense-description">
            Descripción
          </label>
          <input
            id="expense-description"
            className="input w-full"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Cena, alojamiento, combustible..."
            maxLength={80}
            disabled={participants.length === 0}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-[1fr_1.15fr]">
          <div>
            <label className="field-label" htmlFor="expense-amount">
              Importe ({currency})
            </label>
            <input
              id="expense-amount"
              className="input w-full tabular-nums"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="0.00"
              inputMode="decimal"
              disabled={participants.length === 0}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="expense-paid-by">
              Pagó
            </label>
            <select
              id="expense-paid-by"
              className="input w-full"
              value={resolvedPaidById}
              onChange={(event) => setPaidById(event.target.value)}
              disabled={participants.length === 0}
            >
              {participants.map((participant) => (
                <option key={participant.id} value={participant.id}>
                  {participant.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <fieldset>
          <legend className="field-label flex w-full items-center justify-between">
            <span>Dividir entre</span>
            <button
              type="button"
              className="text-xs font-semibold text-[#647019] underline decoration-[#a9be2e] underline-offset-4"
              onClick={() =>
                setSplitAmongIds(
                  resolvedSplitIds.length === participants.length
                    ? []
                    : participants.map(({ id }) => id),
                )
              }
            >
              {resolvedSplitIds.length === participants.length
                ? 'Quitar todos'
                : 'Seleccionar todos'}
            </button>
          </legend>
          <div className="flex flex-wrap gap-2">
            {participants.map((participant) => {
              const selected = resolvedSplitIds.includes(participant.id);
              return (
                <button
                  key={participant.id}
                  type="button"
                  onClick={() => toggleParticipant(participant.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-bold transition ${
                    selected
                      ? 'border-[#1a211c] bg-[#1a211c] text-white'
                      : 'border-black/10 bg-white/60 text-[#59605b] hover:border-black/30'
                  }`}
                  aria-pressed={selected}
                >
                  {selected && <Check size={13} />}
                  {participant.name}
                </button>
              );
            })}
          </div>
        </fieldset>

        <button
          type="submit"
          disabled={
            participants.length === 0 ||
            !description.trim() ||
            !amount ||
            !resolvedPaidById ||
            resolvedSplitIds.length === 0
          }
          className="primary-button mt-1 w-full"
        >
          <Sparkles size={17} />
          Añadir gasto
        </button>
      </form>
    </section>
  );
}
