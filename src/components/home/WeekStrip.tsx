import { CalendarPlus, ChevronRight } from 'lucide-react';
import type { CalendarEvent, EventKind } from '../../lib/calendar';
import { parseLocalDate, toISODate } from '../../lib/dates';

const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

// A semana na primeira tela: os próximos sete dias, com um ponto no que está
// marcado, e o próximo compromisso. Tocar num dia abre o calendário nele.

const DOT: Partial<Record<EventKind, string>> = { consulta: 'bg-azul', exame: 'bg-verde', tarefa: 'bg-warm', celebracao: 'bg-rosa' };

interface Props {
  events: Map<string, CalendarEvent[]>;
  /** O próximo compromisso depois de hoje (o de hoje fica em "Para hoje"). Sem a linha quando a contagem logo abaixo já fala dele. */
  next: CalendarEvent | null | undefined;
  summary: string;
  onDay: (iso: string) => void;
  onAgenda: () => void;
  onOpenNext: (event: CalendarEvent) => void;
}

export default function WeekStrip({ events, next, summary, onDay, onAgenda, onOpenNext }: Props) {
  const today = parseLocalDate(toISODate(new Date()));
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i));
  const when = (iso: string) => parseLocalDate(iso).toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '');

  return (
    <section aria-labelledby="semana-titulo" className="rounded-[28px] bg-surface/80 p-3 space-y-2">
      <div className="flex items-baseline justify-between gap-3 px-1">
        <h2 id="semana-titulo" className="text-[1.05rem] text-ink">
          Próximos dias
        </h2>
        <button type="button" onClick={onAgenda} className="inline-flex items-center text-[13px] font-bold text-azul-strong">
          {summary} <ChevronRight className="w-3.5 h-3.5" aria-hidden />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days.map((d, i) => {
          const iso = toISODate(d);
          const marks = (events.get(iso) ?? []).filter(e => DOT[e.kind] && !e.done);
          return (
            <button
              key={iso}
              type="button"
              onClick={() => onDay(iso)}
              aria-label={`${d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}${marks.length ? `: ${marks.map(e => e.title).join(', ')}` : ''}`}
              className={`flex flex-col items-center rounded-2xl py-1.5 transition active:scale-95 ${i === 0 ? 'bg-ink text-canvas' : 'text-ink hover:bg-surface-2'}`}
            >
              <span className={`text-[10.5px] font-bold ${i === 0 ? '' : 'text-ink-mute'}`}>{d.toLocaleDateString('pt-BR', { weekday: 'narrow' })}</span>
              <span className="text-[15px] font-extrabold tabular">{d.getDate()}</span>
              <span className="flex h-1.5 items-center gap-0.5" aria-hidden>
                {marks.slice(0, 3).map(e => (
                  <span key={e.id} className={`w-1.5 h-1.5 rounded-full ${DOT[e.kind]}`} />
                ))}
              </span>
            </button>
          );
        })}
      </div>
      {next === undefined ? null : next ? (
        <button type="button" onClick={() => onOpenNext(next)} className="w-full flex items-center gap-3 rounded-[20px] bg-canvas/60 px-3 py-2.5 text-left transition active:scale-[0.99]">
          <span className={`w-2 h-9 shrink-0 rounded-full ${DOT[next.kind]}`} aria-hidden />
          <span className="flex-1 min-w-0">
            <span className="block text-[12px] font-extrabold text-ink-mute">{[when(next.date), next.time].filter(Boolean).join(' · ')}</span>
            <span className="block truncate font-bold text-ink">{next.title}</span>
          </span>
          <ChevronRight className="w-4 h-4 shrink-0 text-ink-mute" aria-hidden />
        </button>
      ) : (
        <button type="button" onClick={onAgenda} className="w-full flex items-center gap-2 rounded-[20px] bg-canvas/60 px-3 py-2.5 text-left text-[13.5px] font-bold text-ink-soft">
          <CalendarPlus className="w-4 h-4 shrink-0 text-azul-strong" aria-hidden /> Marcar consulta, exame ou celebração
        </button>
      )}
    </section>
  );
}
