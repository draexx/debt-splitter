import { Plus, Trash2, UsersRound } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { getInitials } from '../lib/format';
import type { Participant } from '../types/ledger';

interface ParticipantPanelProps {
  participants: Participant[];
  onAdd: (name: string) => void;
  onRemove: (participantId: string) => void;
}

const AVATAR_COLORS = [
  'bg-[#d7f442] text-[#1a211c]',
  'bg-[#ffc9b8] text-[#1a211c]',
  'bg-[#c9c8ff] text-[#1a211c]',
  'bg-[#bdeee5] text-[#1a211c]',
  'bg-[#f4dc8d] text-[#1a211c]',
];

export function ParticipantPanel({
  participants,
  onAdd,
  onRemove,
}: ParticipantPanelProps) {
  const [name, setName] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) return;

    onAdd(cleanName);
    setName('');
  }

  return (
    <section className="panel p-5 sm:p-6" aria-labelledby="participants-title">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="icon-tile">
            <UsersRound size={18} strokeWidth={2.2} />
          </span>
          <div>
            <p className="eyebrow">Equipo</p>
            <h2 id="participants-title" className="text-xl font-bold">
              Participantes
            </h2>
          </div>
        </div>
        <span className="count-badge">{participants.length}</span>
      </div>

      <ul className="space-y-2.5">
        {participants.map((participant, index) => (
          <li
            key={participant.id}
            className="group flex items-center gap-3 rounded-2xl border border-black/8 bg-white/65 px-3 py-2.5"
          >
            <span
              aria-hidden="true"
              className={`grid size-9 shrink-0 place-items-center rounded-full text-xs font-extrabold ${AVATAR_COLORS[index % AVATAR_COLORS.length]}`}
            >
              {getInitials(participant.name)}
            </span>
            <span className="min-w-0 flex-1 truncate text-sm font-semibold">
              {participant.name}
            </span>
            <button
              type="button"
              className="rounded-xl p-2 text-black/35 transition hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
              onClick={() => onRemove(participant.id)}
              aria-label={`Eliminar a ${participant.name}`}
            >
              <Trash2 size={15} />
            </button>
          </li>
        ))}
      </ul>

      <form className="mt-4 flex gap-2" onSubmit={handleSubmit}>
        <label htmlFor="participant-name" className="sr-only">
          Nombre del participante
        </label>
        <input
          id="participant-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="input min-w-0 flex-1"
          placeholder="Añadir persona"
          maxLength={40}
        />
        <button
          type="submit"
          className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#1a211c] text-white transition hover:bg-[#303b33] disabled:cursor-not-allowed disabled:opacity-40"
          disabled={!name.trim()}
          aria-label="Añadir participante"
        >
          <Plus size={19} />
        </button>
      </form>
    </section>
  );
}
