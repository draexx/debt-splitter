import { ArrowDownLeft, ArrowRight, CheckCircle2, Scale } from 'lucide-react';
import { formatCurrency, getInitials } from '../lib/format';
import type {
  CurrencyCode,
  ParticipantBalance,
  SettlementTransaction,
} from '../types/ledger';

interface SettlementViewProps {
  balances: ParticipantBalance[];
  settlements: SettlementTransaction[];
  currency: CurrencyCode;
}

export function SettlementView({
  balances,
  settlements,
  currency,
}: SettlementViewProps) {
  return (
    <section
      className="panel panel-dark h-fit overflow-hidden text-white"
      aria-labelledby="settlements-title"
    >
      <div className="border-b border-white/10 p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="icon-tile bg-[#d7f442] text-[#1a211c]">
              <Scale size={18} />
            </span>
            <div>
              <p className="eyebrow text-white/45">Optimizado</p>
              <h2 id="settlements-title" className="text-xl font-bold">
                Liquidaciones
              </h2>
            </div>
          </div>
          <span className="rounded-full bg-white/8 px-2.5 py-1 text-xs font-bold text-white/65">
            {settlements.length}
          </span>
        </div>
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/55">
          El grafo se reduce al mínimo número de pagos para equilibrar el grupo.
        </p>
      </div>

      <div className="p-5 sm:p-6">
        {settlements.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
            <CheckCircle2
              className="mx-auto text-[#d7f442]"
              size={34}
              strokeWidth={1.7}
            />
            <p className="mt-3 font-bold">Todo está en equilibrio</p>
            <p className="mt-1 text-xs text-white/45">
              No hay pagos pendientes por realizar.
            </p>
          </div>
        ) : (
          <ol className="space-y-3">
            {settlements.map((settlement, index) => (
              <li
                key={`${settlement.fromId}-${settlement.toId}`}
                className="relative rounded-2xl border border-white/10 bg-white/[0.055] p-4"
              >
                <span className="absolute right-3 top-3 text-[10px] font-bold text-white/25">
                  0{index + 1}
                </span>
                <div className="flex items-center gap-2.5">
                  <span className="grid size-9 place-items-center rounded-full bg-[#ffc9b8] text-[11px] font-extrabold text-[#1a211c]">
                    {getInitials(settlement.fromName)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold">
                      {settlement.fromName}
                    </p>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-white/35">
                      Paga
                    </p>
                  </div>
                </div>
                <div className="my-3 flex items-center gap-2">
                  <span className="h-px flex-1 bg-white/10" />
                  <ArrowDownLeft size={13} className="text-[#d7f442]" />
                  <span className="text-lg font-black tabular-nums text-[#d7f442]">
                    {formatCurrency(settlement.amount, currency)}
                  </span>
                  <ArrowRight size={13} className="text-[#d7f442]" />
                  <span className="h-px flex-1 bg-white/10" />
                </div>
                <div className="flex items-center justify-end gap-2.5">
                  <div className="text-right">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-white/35">
                      Recibe
                    </p>
                    <p className="text-xs font-bold">{settlement.toName}</p>
                  </div>
                  <span className="grid size-9 place-items-center rounded-full bg-[#c9c8ff] text-[11px] font-extrabold text-[#1a211c]">
                    {getInitials(settlement.toName)}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        )}

        {balances.length > 0 && (
          <div className="mt-6 border-t border-white/10 pt-5">
            <p className="mb-3 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white/35">
              Balances netos
            </p>
            <ul className="space-y-2.5">
              {balances.map((balance) => (
                <li
                  key={balance.participantId}
                  className="flex items-center justify-between gap-3 text-xs"
                >
                  <span className="truncate text-white/55">{balance.name}</span>
                  <span
                    className={`font-bold tabular-nums ${
                      balance.netBalance > 0
                        ? 'text-[#d7f442]'
                        : balance.netBalance < 0
                          ? 'text-[#ffc9b8]'
                          : 'text-white/35'
                    }`}
                  >
                    {balance.netBalance > 0 ? '+' : ''}
                    {formatCurrency(balance.netBalance, currency)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
