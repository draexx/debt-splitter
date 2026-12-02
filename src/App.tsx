import {
  ArrowUpRight,
  Check,
  CircleDollarSign,
  Code2,
  RotateCcw,
  Share2,
  ShieldCheck,
  UsersRound,
  WalletCards,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { ExpenseForm } from './components/ExpenseForm';
import { ExpenseList } from './components/ExpenseList';
import { ParticipantPanel } from './components/ParticipantPanel';
import { SettlementView } from './components/SettlementView';
import { useLocalStorage } from './hooks/useLocalStorage';
import { CURRENCY_LABELS, formatCurrency } from './lib/format';
import {
  calculateBalances,
  getLedgerTotal,
  simplifyDebts,
} from './services/debtEngine';
import {
  decodeLedgerFromUrl,
  encodeLedgerToUrl,
  isLedgerState,
} from './services/urlCodec';
import type {
  CurrencyCode,
  Expense,
  LedgerState,
} from './types/ledger';

const STORAGE_KEY = 'dgs-ledger-v1';

const DEFAULT_LEDGER: LedgerState = {
  title: 'Escapada al valle',
  currency: 'BOB',
  participants: [
    { id: 'participant-ana', name: 'Ana' },
    { id: 'participant-marco', name: 'Marco' },
    { id: 'participant-luisa', name: 'Luisa' },
  ],
  expenses: [
    {
      id: 'expense-lodging',
      description: 'Alojamiento',
      amount: 450,
      paidById: 'participant-ana',
      splitAmongIds: [
        'participant-ana',
        'participant-marco',
        'participant-luisa',
      ],
      createdAt: 1735689600000,
    },
    {
      id: 'expense-food',
      description: 'Almuerzo en Samaipata',
      amount: 180,
      paidById: 'participant-marco',
      splitAmongIds: [
        'participant-ana',
        'participant-marco',
        'participant-luisa',
      ],
      createdAt: 1735776000000,
    },
    {
      id: 'expense-fuel',
      description: 'Combustible',
      amount: 120,
      paidById: 'participant-luisa',
      splitAmongIds: ['participant-ana', 'participant-marco'],
      createdAt: 1735862400000,
    },
  ],
};

const EMPTY_LEDGER: LedgerState = {
  title: 'Mi nuevo grupo',
  currency: 'BOB',
  participants: [],
  expenses: [],
};

function createId(): string {
  return crypto.randomUUID();
}

function App() {
  const sharedLedger = useMemo(() => decodeLedgerFromUrl(), []);
  const [ledger, setLedger] = useLocalStorage(STORAGE_KEY, DEFAULT_LEDGER, {
    initialOverride: sharedLedger ?? undefined,
    isValid: isLedgerState,
  });
  const [notice, setNotice] = useState('');
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const balances = useMemo(
    () => calculateBalances(ledger.participants, ledger.expenses),
    [ledger.expenses, ledger.participants],
  );
  const settlements = useMemo(() => simplifyDebts(balances), [balances]);
  const totalSpent = useMemo(
    () => getLedgerTotal(ledger.expenses),
    [ledger.expenses],
  );

  function showNotice(message: string) {
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    setNotice(message);
    noticeTimer.current = setTimeout(() => setNotice(''), 2600);
  }

  function addParticipant(name: string) {
    setLedger((current) => ({
      ...current,
      participants: [...current.participants, { id: createId(), name }],
    }));
  }

  function removeParticipant(participantId: string) {
    const hasExpenses = ledger.expenses.some(
      (expense) =>
        expense.paidById === participantId ||
        expense.splitAmongIds.includes(participantId),
    );
    if (hasExpenses) {
      showNotice('Elimina primero los gastos vinculados a esa persona.');
      return;
    }

    setLedger((current) => ({
      ...current,
      participants: current.participants.filter(
        ({ id }) => id !== participantId,
      ),
    }));
  }

  function addExpense(expense: Expense) {
    setLedger((current) => ({
      ...current,
      expenses: [...current.expenses, expense],
    }));
    showNotice('Gasto añadido. Los balances ya están actualizados.');
  }

  function removeExpense(expenseId: string) {
    setLedger((current) => ({
      ...current,
      expenses: current.expenses.filter(({ id }) => id !== expenseId),
    }));
  }

  async function shareLedger() {
    const url = encodeLedgerToUrl(ledger);
    try {
      await navigator.clipboard.writeText(url);
      showNotice('Enlace copiado. Compártelo con tu grupo.');
    } catch (error) {
      console.error('No se pudo copiar el enlace del libro.', error);
      window.prompt('Copia este enlace para compartir el libro:', url);
    }
  }

  function resetLedger() {
    if (
      window.confirm(
        '¿Quieres empezar un libro nuevo? Los datos actuales se eliminarán de este navegador.',
      )
    ) {
      setLedger(EMPTY_LEDGER);
      window.history.replaceState(null, '', window.location.pathname);
      showNotice('Libro nuevo listo.');
    }
  }

  return (
    <div className="app-shell min-h-screen">
      <header className="site-header">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-5 sm:px-7 lg:px-10">
        <a href="/" className="flex items-center gap-3 text-white" aria-label="DGS inicio">
          <span className="logo-mark" aria-hidden="true">
            <img src="/pc-monogram-white.svg" alt="" />
          </span>
          <div>
            <p className="brand-display text-sm font-black tracking-[0.08em]">
              DGS
            </p>
            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/45">
              Pedro Carranza · The Lab
            </p>
          </div>
        </a>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-[11px] font-bold text-white/55 sm:inline-flex">
            <ShieldCheck size={13} />
            Local y privado
          </span>
          <button
            type="button"
            onClick={resetLedger}
            className="secondary-button px-3 sm:px-4"
            title="Crear libro nuevo"
          >
            <RotateCcw size={15} />
            <span className="hidden sm:inline">Nuevo</span>
          </button>
          <button type="button" onClick={shareLedger} className="primary-button">
            <Share2 size={15} />
            Compartir
          </button>
        </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-7 lg:px-10">
        <section className="hero-grid relative mt-5 overflow-hidden rounded-xl border border-white/5 bg-[#0e3146] p-6 text-white shadow-[0_24px_60px_rgba(8,27,42,0.16)] sm:p-9 lg:p-11">
          <div className="relative z-10 max-w-2xl">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-white/75">
              <span className="size-1.5 rounded-full bg-[#e9691e]" />
              Client-Side Engine · v1.0
            </span>
            <label htmlFor="ledger-title" className="sr-only">
              Nombre del grupo
            </label>
            <input
              id="ledger-title"
              value={ledger.title}
              onChange={(event) =>
                setLedger((current) => ({
                  ...current,
                  title: event.target.value,
                }))
              }
              className="brand-display block w-full border-0 bg-transparent p-0 text-4xl font-black tracking-[-0.055em] text-white outline-none placeholder:text-white/25 sm:text-5xl lg:text-6xl"
              placeholder="Nombra tu grupo"
              maxLength={60}
            />
            <p className="mt-4 max-w-xl text-sm leading-6 text-white/60 sm:text-base">
              Registra gastos, divide según quién participó y convierte las
              deudas del grupo en los pagos más simples posibles. Sin cuentas
              ni servidor.
            </p>
          </div>

          <div className="relative z-10 mt-8 grid grid-cols-3 gap-2 sm:gap-3 lg:ml-auto lg:mt-0 lg:w-full lg:max-w-sm">
            <div className="metric-card">
              <CircleDollarSign size={17} className="text-[#e9691e]" />
              <p className="metric-label">Total gastado</p>
              <p className="mt-1 text-xs font-black tabular-nums sm:text-lg">
                {formatCurrency(totalSpent, ledger.currency)}
              </p>
            </div>
            <div className="metric-card">
              <UsersRound size={17} className="text-[#35a9db]" />
              <p className="metric-label">Participantes</p>
              <p className="mt-1 text-2xl font-black tabular-nums">
                {ledger.participants.length}
              </p>
            </div>
            <div className="metric-card">
              <WalletCards size={17} className="text-[#35a9db]" />
              <p className="metric-label">Pagos</p>
              <p className="mt-1 text-2xl font-black tabular-nums">
                {settlements.length}
              </p>
            </div>
          </div>
          <div className="hero-orbit" aria-hidden="true" />
        </section>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/8 bg-white/45 px-4 py-3">
          <p className="flex items-center gap-2 text-xs font-semibold text-[#526b79]">
            <Check size={14} className="text-[#168fc4]" />
            System_Status: Guardado localmente
          </p>
          <label className="flex items-center gap-2 text-[11px] font-bold text-[#727973]">
            Moneda
            <select
              value={ledger.currency}
              onChange={(event) =>
                setLedger((current) => ({
                  ...current,
                  currency: event.target.value as CurrencyCode,
                }))
              }
              className="rounded-md border border-[#0e3146]/15 bg-white px-2.5 py-1.5 text-xs font-bold text-[#0e3146] outline-none focus:border-[#168fc4]"
              aria-label="Moneda"
            >
              {(Object.keys(CURRENCY_LABELS) as CurrencyCode[]).map(
                (currency) => (
                  <option key={currency} value={currency}>
                    {CURRENCY_LABELS[currency]}
                  </option>
                ),
              )}
            </select>
          </label>
        </div>

        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(320px,0.8fr)]">
          <div className="space-y-5">
            <div className="grid items-start gap-5 md:grid-cols-2">
              <ParticipantPanel
                participants={ledger.participants}
                onAdd={addParticipant}
                onRemove={removeParticipant}
              />
              <ExpenseForm
                participants={ledger.participants}
                currency={ledger.currency}
                onAdd={addExpense}
              />
            </div>
            <ExpenseList
              expenses={ledger.expenses}
              participants={ledger.participants}
              currency={ledger.currency}
              onRemove={removeExpense}
            />
          </div>

          <SettlementView
            balances={balances}
            settlements={settlements}
            currency={ledger.currency}
          />
        </div>
      </main>

      <footer className="border-t border-black/8 px-4 py-6 text-xs text-[#737a74] sm:px-7">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <p>
              Hecho para dividir gastos, no amistades.{' '}
              <span className="font-bold text-[#0e3146]">100% client-side.</span>
            </p>
            <a
              href="https://pedrocarranza.com"
              className="font-bold text-[#2a99c9] transition hover:text-[#e9691e]"
            >
              Pedro Carranza · The Lab
            </a>
          </div>
          <a
            href="https://github.com/draexx/debt-splitter"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-bold transition hover:text-[#e9691e]"
          >
            <Code2 size={14} />
            Código abierto
            <ArrowUpRight size={12} />
          </a>
        </div>
      </footer>

      {notice && (
        <div
          className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-md bg-[#0e3146] px-4 py-3 text-xs font-bold text-white shadow-xl"
          role="status"
        >
          <Check size={14} className="text-[#e9691e]" />
          {notice}
        </div>
      )}
    </div>
  );
}

export default App;
