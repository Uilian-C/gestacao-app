import { useState } from 'react';
import { HeartPulse, Scale } from 'lucide-react';
import { daysBetween, formatBR, parseLocalDate, toISODate, type GestationalAge } from '../../lib/dates';
import { isHighBloodPressure } from '../../lib/health';
import { inPeriod, toEntries, type Period } from '../../lib/symptoms';
import { BMI_LABEL, bmi, bmiClass, expectedGain } from '../../lib/weightGain';
import type { DashboardView, HealthMetric, PregnancyProfile, SymptomItem } from '../../types';
import { BloodPressureChart, WeightChart, type WeightPoint } from '../charts/charts';
import { inputClass } from '../styles';
import { Button, EmptyState, Field, Fold, Segmented } from '../ui';

type PeriodId = '4sem' | 'trimestre' | 'tudo';

interface Props {
  age: GestationalAge;
  profile: PregnancyProfile & { dumDate: string };
  symptoms: SymptomItem[];
  metrics: HealthMetric[];
  migrationPending: boolean;
  busy: boolean;
  onSaveProfile: (preWeightKg: number, heightCm: number) => Promise<boolean>;
  currentWeek: number;
  view: DashboardView;
  /** Os registros do período, por dia, embaixo dos gráficos. */
  records: (period: Period) => React.ReactNode;
}

const fmt = (n: number, d = 1) => n.toLocaleString('pt-BR', { maximumFractionDigits: d });
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

export default function DashboardTab(props: Props) {
  const { age, profile, symptoms, metrics, migrationPending, busy, onSaveProfile, view } = props;
  const [periodId, setPeriodId] = useState<PeriodId>('4sem');

  const today = parseLocalDate(toISODate(new Date()));
  const dum = parseLocalDate(profile.dumDate);
  const weekOf = (d: Date) => Math.max(0, Math.floor(daysBetween(dum, d) / 7));

  const startWeek = age.trimester === 1 ? 0 : age.trimester === 2 ? 13 : 27;
  const period: Period =
    periodId === '4sem' ? { from: addDays(today, -27), to: today } : periodId === 'trimestre' ? { from: addDays(dum, startWeek * 7), to: today } : { from: dum, to: today };

  const inPeriodCount = toEntries(symptoms).filter(e => inPeriod(e.date, period)).length;

  const weekFrom = weekOf(period.from);
  const weekTo = weekOf(period.to);
  return (
    <div className="space-y-5">
      {view === 'sintomas' && (
        <>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <p className="text-xs text-ink-mute">
              Semanas {weekFrom} a {weekTo} · {inPeriodCount} {inPeriodCount === 1 ? 'registro' : 'registros'}
            </p>
            <Segmented
              label="Período"
              size="sm"
              value={periodId}
              onChange={setPeriodId}
              options={[
                { value: '4sem', label: '4 semanas' },
                { value: 'trimestre', label: 'Trimestre' },
                { value: 'tudo', label: 'Tudo' },
              ]}
            />
          </div>

          <section aria-label="Registros de sintomas" className="space-y-3">
            <h2 className="px-1 text-[1.1rem] text-ink">Registros</h2>
            {props.records(period)}
          </section>
        </>
      )}

      {view === 'corpo' && (
        <>
          <PressureSection metrics={metrics} />
          <WeightSection profile={profile} metrics={metrics} migrationPending={migrationPending} busy={busy} onSaveProfile={onSaveProfile} />
          <section aria-label="Registros de peso e pressão" className="space-y-3">
            <h2 className="px-1 text-[1.1rem] text-ink">Registros</h2>
            {props.records({ from: dum, to: today })}
          </section>
        </>
      )}
    </div>
  );
}

function WeightSection({ profile, metrics, migrationPending, busy, onSaveProfile }: { profile: PregnancyProfile & { dumDate: string }; metrics: HealthMetric[]; migrationPending: boolean; busy: boolean; onSaveProfile: (w: number, h: number) => Promise<boolean> }) {
  const [editing, setEditing] = useState(false);
  const withWeight = metrics.filter(m => m.weight_kg !== null).map(m => ({ ...m, weight_kg: m.weight_kg as number }));
  const hasProfile = profile.preWeightKg !== null && profile.heightCm !== null;
  const cls = hasProfile ? bmiClass(bmi(profile.preWeightKg!, profile.heightCm!)) : null;

  const points: WeightPoint[] = withWeight.map(m => ({
    week: m.week_number,
    kg: m.weight_kg,
    value: hasProfile ? m.weight_kg - profile.preWeightKg! : m.weight_kg,
    date: m.recorded_at,
  }));
  const last = points[points.length - 1];
  const band = cls && points.length
    ? Array.from({ length: Math.max(2, Math.max(...points.map(p => p.week)) + 2 - Math.min(...points.map(p => p.week))) }, (_, i) => {
        const week = Math.min(...points.map(p => p.week)) + i;
        const [min, max] = expectedGain(week, cls);
        return { week, min, max };
      })
    : null;

  return (
    <Fold icon={<Scale />} title="Ganho de peso" summary={last ? `${fmt(last.kg)} kg na semana ${last.week}` : 'Nenhum peso registrado ainda'} defaultOpen>
      <p className="text-[13px] text-ink-soft mb-3">
        {hasProfile ? `IMC antes da gravidez: ${fmt(bmi(profile.preWeightKg!, profile.heightCm!))} (${BMI_LABEL[cls!].toLowerCase()}).` : 'Informe o peso de antes da gravidez e a altura para ver a faixa recomendada.'}
        {!migrationPending && hasProfile && (
          <button onClick={() => setEditing(v => !v)} className="ml-1.5 text-[13px] font-semibold text-ink-mute underline underline-offset-2">
            editar
          </button>
        )}
      </p>
      {(!hasProfile || editing) && !migrationPending && (
        <ProfileForm initial={profile} busy={busy} onSave={async (w, h) => { if (await onSaveProfile(w, h)) setEditing(false); }} />
      )}
      {points.length < 2 ? (
        <EmptyState icon={<Scale />} title={last ? `Último peso: ${fmt(last.kg)} kg` : 'Poucas medições de peso'}>
          {last ? `Semana ${last.week}. Com mais uma medição o gráfico aparece.` : 'Use “Registrar peso ou pressão”, logo acima. Com duas medições o gráfico aparece.'}
        </EmptyState>
      ) : (
        <div className="space-y-3 mt-2">
          {cls && last && (
            <p className="text-ink">
              <strong className="tabular">{last.value >= 0 ? '+' : ''}{fmt(last.value)} kg</strong> desde antes da gravidez
            </p>
          )}
          <WeightChart points={points} band={band} mode={hasProfile ? 'ganho' : 'peso'} />
          {hasProfile && (
            <p className="text-xs text-ink-mute">
              Faixa do Institute of Medicine (2009) por IMC pré-gestacional. A Caderneta da Gestante usa a curva brasileira, com valores próximos. Quem avalia o ganho de peso é o obstetra ou a nutricionista.
            </p>
          )}
        </div>
      )}
    </Fold>
  );
}

function ProfileForm({ initial, busy, onSave }: { initial: PregnancyProfile; busy: boolean; onSave: (w: number, h: number) => void }) {
  const [weight, setWeight] = useState(initial.preWeightKg?.toString().replace('.', ',') ?? '');
  const [height, setHeight] = useState(initial.heightCm?.toString() ?? '');
  const [error, setError] = useState<string | null>(null);
  return (
    <form
      className="grid sm:grid-cols-3 gap-3 items-end bg-surface-2 rounded-2xl p-4 mb-4"
      onSubmit={e => {
        e.preventDefault();
        const w = Number(weight.replace(',', '.'));
        const h = Number(height.replace(',', '.'));
        if (!(w >= 30 && w <= 250) || !(h >= 120 && h <= 220)) {
          setError('Confira os valores: peso em kg (ex.: 60) e altura em cm (ex.: 165).');
          return;
        }
        setError(null);
        onSave(w, h);
      }}
    >
      <Field label="Peso antes da gravidez (kg)" htmlFor="peso-pre">
        <input id="peso-pre" inputMode="decimal" className={inputClass} placeholder="ex.: 60" value={weight} onChange={e => setWeight(e.target.value)} />
      </Field>
      <Field label="Altura (cm)" htmlFor="altura">
        <input id="altura" inputMode="numeric" className={inputClass} placeholder="ex.: 165" value={height} onChange={e => setHeight(e.target.value)} />
      </Field>
      <Button type="submit" disabled={busy}>Salvar</Button>
      {error && <p className="sm:col-span-3 text-sm font-semibold text-alert" role="alert">{error}</p>}
    </form>
  );
}

function PressureSection({ metrics }: { metrics: HealthMetric[] }) {
  const readings = metrics.filter(m => m.systolic_bp !== null && m.diastolic_bp !== null);
  const high = readings.filter(m => isHighBloodPressure(m.systolic_bp, m.diastolic_bp));
  return (
    <Fold icon={<HeartPulse />} title="Pressão arterial" summary={readings.length ? `${readings.length} ${readings.length === 1 ? 'medição' : 'medições'}${high.length ? ` · ${high.length} acima de 140/90` : ' · nenhuma acima de 140/90'}` : 'Nenhuma pressão registrada ainda'} defaultOpen={high.length > 0}>
      {readings.length === 0 ? (
        <EmptyState icon={<HeartPulse />} title="Nenhuma pressão registrada">Medições em casa ou na consulta: use “Registrar peso ou pressão”, logo acima.</EmptyState>
      ) : (
        <>
          <BloodPressureChart
            points={readings.map(m => ({
              label: `sem ${m.week_number}`,
              date: `${formatBR(m.recorded_at)} · semana ${m.week_number}`,
              systolic: m.systolic_bp!,
              diastolic: m.diastolic_bp!,
            }))}
          />
          <details className="mt-3 text-sm">
            <summary className="cursor-pointer font-semibold text-ink-mute">Ver em tabela</summary>
            <table className="w-full mt-2 tabular">
              <thead>
                <tr className="text-left text-xs text-ink-mute"><th className="py-1">Data</th><th>Semana</th><th>Pressão</th></tr>
              </thead>
              <tbody>
                {readings.map(m => (
                  <tr key={m.id} className="border-t border-line">
                    <td className="py-1.5">{formatBR(m.recorded_at)}</td>
                    <td>{m.week_number}</td>
                    <td className={isHighBloodPressure(m.systolic_bp, m.diastolic_bp) ? 'text-alert font-semibold' : ''}>{m.systolic_bp}/{m.diastolic_bp} mmHg</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}
    </Fold>
  );
}
