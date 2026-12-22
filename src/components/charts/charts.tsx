import { useState, type ReactNode } from 'react';
import { useElementWidth } from '../../hooks/useElementWidth';

// Regras de desenho (iguais em todos os gráficos): linhas de 2px, marcadores
// de raio 4 com anel da cor da superfície, grade fina e discreta, texto nas
// cores de texto e nunca na cor da série, dica ao passar o dedo/mouse.

const C = {
  grid: 'var(--c-grid)',
  surface: 'var(--c-surface)',
  ink: 'var(--c-ink)',
  inkSoft: 'var(--c-ink-soft)',
  inkMute: 'var(--c-ink-mute)',
  alert: 'var(--c-alert)',
  brand: 'var(--c-brand)',
  brandSoft: 'var(--c-brand-soft)',
  series1: 'var(--c-series-1)',
  series2: 'var(--c-series-2)',
  int: (n: number) => `var(--c-int-${Math.min(5, Math.max(1, Math.round(n)))})`,
};

const scale = (d0: number, d1: number, r0: number, r1: number) => (v: number) => r0 + ((v - d0) / (d1 - d0 || 1)) * (r1 - r0);
const fmt = (n: number, digits = 1) => n.toLocaleString('pt-BR', { maximumFractionDigits: digits });

function niceTicks(min: number, max: number, count = 4): number[] {
  const span = max - min || 1;
  const raw = span / count;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map(m => m * pow).find(s => s >= raw) ?? raw;
  const ticks: number[] = [];
  for (let v = Math.ceil(min / step) * step; v <= max + 1e-9; v += step) ticks.push(Number(v.toFixed(6)));
  return ticks;
}

function Tooltip({ x, y, width, children }: { x: number; y: number; width: number; children: ReactNode }) {
  const boxWidth = 180;
  const left = Math.min(Math.max(0, x - boxWidth / 2), Math.max(0, width - boxWidth));
  return (
    <div className="pointer-events-none absolute z-10 rounded-xl border border-line bg-surface px-3 py-2 text-xs text-ink shadow-md" style={{ left, top: Math.max(0, y - 8), width: boxWidth, transform: 'translateY(-100%)' }}>
      {children}
    </div>
  );
}

function LegendItem({ swatch, label }: { swatch: ReactNode; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-ink-soft">
      {swatch}
      {label}
    </span>
  );
}
const Line = ({ color }: { color: string }) => <span className="inline-block w-4 h-0.5 rounded" style={{ background: color }} />;

/* ---------- Peso: ganho acumulado e faixa recomendada ---------- */

export interface WeightPoint {
  week: number;
  value: number;
  date: string;
  kg: number;
}

export function WeightChart({ points, band, mode }: { points: WeightPoint[]; band: Array<{ week: number; min: number; max: number }> | null; mode: 'ganho' | 'peso' }) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const H = 210, padL = 40, padR = 26, padT = 14, padB = 30;
  const weeks = [...points.map(p => p.week), ...(band?.map(b => b.week) ?? [])];
  const values = [...points.map(p => p.value), ...(band?.flatMap(b => [b.min, b.max]) ?? [])];
  const wMin = Math.min(...weeks), wMax = Math.max(...weeks, wMin + 1);
  const vMin = Math.floor(Math.min(...values) - 0.5), vMax = Math.ceil(Math.max(...values) + 0.5);
  const x = scale(wMin, wMax, padL, width - padR);
  const y = scale(vMin, vMax, H - padB, padT);
  const yTicks = niceTicks(vMin, vMax, 4);
  const xTicks = niceTicks(wMin, wMax, Math.max(2, Math.floor(width / 70))).filter(t => Number.isInteger(t));
  const active = hover !== null ? points[hover] : null;
  const unit = mode === 'ganho' ? 'kg ganhos' : 'kg';

  const bandPath = band && band.length > 1
    ? `M${band.map(b => `${x(b.week)},${y(b.max)}`).join(' L')} L${[...band].reverse().map(b => `${x(b.week)},${y(b.min)}`).join(' L')} Z`
    : null;

  const onMove = (clientX: number, rect: DOMRect) => {
    const px = clientX - rect.left;
    let best = 0;
    points.forEach((p, i) => {
      if (Math.abs(x(p.week) - px) < Math.abs(x(points[best].week) - px)) best = i;
    });
    setHover(best);
  };

  return (
    <div className="space-y-2">
      {bandPath && (
        <div className="flex flex-wrap gap-4">
          <LegendItem swatch={<Line color={C.brand} />} label={mode === 'ganho' ? 'ganho de peso' : 'peso'} />
          <LegendItem swatch={<span className="inline-block w-4 h-3 rounded-sm" style={{ background: C.brandSoft, outline: `1px solid ${C.brand}` }} />} label="faixa recomendada" />
        </div>
      )}
      <div ref={ref} className="relative">
        <svg width={width} height={H} role="img" aria-label={mode === 'ganho' ? 'Ganho de peso por semana e faixa recomendada' : 'Peso por semana'} onPointerMove={e => onMove(e.clientX, e.currentTarget.getBoundingClientRect())} onPointerLeave={() => setHover(null)}>
          {yTicks.map(t => (
            <g key={t}>
              <line x1={padL} x2={width - padR} y1={y(t)} y2={y(t)} style={{ stroke: C.grid }} strokeWidth={1} />
              <text x={padL - 8} y={y(t) + 4} textAnchor="end" fontSize={11} style={{ fill: C.inkMute }} className="tabular">{fmt(t)}</text>
            </g>
          ))}
          {xTicks.map(t => (
            <text key={t} x={x(t)} y={H - 10} textAnchor="middle" fontSize={11} style={{ fill: C.inkMute }}>sem {t}</text>
          ))}
          {bandPath && <path d={bandPath} style={{ fill: C.brand, fillOpacity: 0.12 }} />}
          {active && <line x1={x(active.week)} x2={x(active.week)} y1={padT} y2={H - padB} style={{ stroke: C.inkMute }} strokeWidth={1} />}
          {points.length > 1 && <path d={points.map((p, i) => `${i ? 'L' : 'M'}${x(p.week)},${y(p.value)}`).join(' ')} fill="none" style={{ stroke: C.brand }} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />}
          {points.map((p, i) => (
            <circle key={i} cx={x(p.week)} cy={y(p.value)} r={hover === i ? 6 : 4} style={{ fill: C.brand, stroke: C.surface }} strokeWidth={2} />
          ))}
          <text x={padL - 8} y={10} textAnchor="end" fontSize={10} style={{ fill: C.inkMute }}>kg</text>
        </svg>
        {active && (
          <Tooltip x={x(active.week)} y={y(active.value)} width={width}>
            <p className="font-semibold">Semana {active.week}</p>
            <p className="text-ink-soft tabular">
              {fmt(active.kg)} kg{mode === 'ganho' ? ` · ${active.value >= 0 ? '+' : ''}${fmt(active.value)} ${unit}` : ''}
            </p>
            {band && (() => {
              const b = band.find(r => r.week === active.week);
              return b ? <p className="text-ink-mute tabular">Faixa: {fmt(b.min)} a {fmt(b.max)} kg</p> : null;
            })()}
          </Tooltip>
        )}
      </div>
    </div>
  );
}

/* ---------- Pressão arterial com a linha de 140/90 ---------- */

export interface PressurePoint {
  label: string;
  date: string;
  systolic: number;
  diastolic: number;
}

export function BloodPressureChart({ points }: { points: PressurePoint[] }) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const H = 220, padL = 40, padR = 52, padT = 14, padB = 30;
  const values = points.flatMap(p => [p.systolic, p.diastolic]);
  const vMin = Math.min(50, ...values) - 5, vMax = Math.max(150, ...values) + 5;
  const x = scale(0, Math.max(1, points.length - 1), padL, width - padR);
  const y = scale(vMin, vMax, H - padB, padT);
  const yTicks = niceTicks(vMin, vMax, 4);
  const active = hover !== null ? points[hover] : null;
  const labelEvery = Math.ceil(points.length / Math.max(2, Math.floor(width / 64)));

  const series = [
    { key: 'systolic' as const, label: 'Máxima (sistólica)', color: C.series1, limit: 140 },
    { key: 'diastolic' as const, label: 'Mínima (diastólica)', color: C.series2, limit: 90 },
  ];

  const onMove = (clientX: number, rect: DOMRect) => {
    const px = clientX - rect.left;
    const idx = Math.round(((px - padL) / (width - padL - padR)) * (points.length - 1));
    setHover(Math.min(points.length - 1, Math.max(0, idx)));
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-4">
        {series.map(s => <LegendItem key={s.key} swatch={<Line color={s.color} />} label={s.label} />)}
        <LegendItem swatch={<Line color={C.alert} />} label="limite de atenção (140/90)" />
      </div>
      <div ref={ref} className="relative">
        <svg width={width} height={H} role="img" aria-label="Pressão arterial máxima e mínima por medição" onPointerMove={e => onMove(e.clientX, e.currentTarget.getBoundingClientRect())} onPointerLeave={() => setHover(null)}>
          {yTicks.map(t => (
            <g key={t}>
              <line x1={padL} x2={width - padR} y1={y(t)} y2={y(t)} style={{ stroke: C.grid }} strokeWidth={1} />
              <text x={padL - 8} y={y(t) + 4} textAnchor="end" fontSize={11} style={{ fill: C.inkMute }}>{t}</text>
            </g>
          ))}
          {series.map(s => (
            <g key={`lim-${s.key}`}>
              <line x1={padL} x2={width - padR} y1={y(s.limit)} y2={y(s.limit)} style={{ stroke: C.alert }} strokeWidth={1} />
              <text x={width - padR + 6} y={y(s.limit) + 4} fontSize={11} style={{ fill: C.inkSoft }}>{s.limit}</text>
            </g>
          ))}
          {points.map((p, i) => (i % labelEvery === 0 ? <text key={i} x={x(i)} y={H - 10} textAnchor="middle" fontSize={11} style={{ fill: C.inkMute }}>{p.label}</text> : null))}
          {active && <line x1={x(hover!)} x2={x(hover!)} y1={padT} y2={H - padB} style={{ stroke: C.inkMute }} strokeWidth={1} />}
          {series.map(s => (
            <g key={s.key}>
              {points.length > 1 && <path d={points.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p[s.key])}`).join(' ')} fill="none" style={{ stroke: s.color }} strokeWidth={2} strokeLinejoin="round" />}
              {points.map((p, i) => (
                <circle key={i} cx={x(i)} cy={y(p[s.key])} r={hover === i ? 6 : 4} style={{ fill: s.color, stroke: C.surface }} strokeWidth={2} />
              ))}
            </g>
          ))}
        </svg>
        {active && (
          <Tooltip x={x(hover!)} y={y(active.systolic)} width={width}>
            <p className="font-semibold">{active.date}</p>
            <p className="text-ink-soft tabular">{active.systolic}/{active.diastolic} mmHg{active.systolic >= 140 || active.diastolic >= 90 ? ' · acima de 140/90' : ''}</p>
          </Tooltip>
        )}
      </div>
    </div>
  );
}
