import { PHASES } from '../../content/prenatalPlan';

import { phaseOf } from '../../lib/journey';


// O progresso da Jornada à vista: a gestação nas quatro fases, com a semana
// de hoje, e o planejado × realizado semana a semana (o que já devia ter
// começado, o que foi feito e o que está agendado).

const W_FROM = 4;

/** A gestação nas quatro fases, com o marcador da semana atual. */
export function GestationStrip({ week }: { week: number }) {
  const current = phaseOf(week);
  const pos = Math.min(100, Math.max(0, ((week - W_FROM) / (40 - W_FROM)) * 100));
  return (
    <div className="space-y-1.5" aria-label={`Semana ${week} de 40, fase ${current.title}`} role="img">
      <div className="relative pt-6">
        <span className="absolute top-0 -translate-x-1/2 rounded-full bg-ink px-2 py-0.5 text-[10.5px] font-extrabold text-surface whitespace-nowrap" style={{ left: `clamp(24px, ${pos}%, calc(100% - 24px))` }}>
          sem. {week}
        </span>
        <div className="flex gap-1 h-2.5">
          {PHASES.map(p => {
            const span = Math.min(p.to, 40) - p.from + 1;
            const filled = Math.min(1, Math.max(0, (week - p.from + 1) / span));
            return (
              <div key={p.id} className="relative rounded-full bg-surface overflow-hidden" style={{ flex: span }}>
                <div className={`absolute inset-y-0 left-0 rounded-full ${p.id === current.id ? 'bg-brand' : 'bg-brand/45'}`} style={{ width: `${filled * 100}%` }} />
              </div>
            );
          })}
        </div>
      </div>
      <div className="relative h-4 text-[10.5px] text-ink-mute">
        {PHASES.map((p, i) => {
          // Cada nome no começo da sua fase; o último preso à borda direita, para não cortar.
          const start = (p.from - W_FROM) / (40 - W_FROM + 1);
          const edge = i === PHASES.length - 1 ? { right: 0 } : { left: `${start * 100}%` };
          return (
            <span key={p.id} className={`absolute top-0 whitespace-nowrap ${p.id === current.id ? 'text-ink font-bold' : ''}`} style={edge}>
              {p.title}
            </span>
          );
        })}
      </div>
    </div>
  );
}
