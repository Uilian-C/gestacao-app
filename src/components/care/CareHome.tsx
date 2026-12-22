import { useState } from 'react';
import { Activity, CalendarPlus, ChevronRight, ClipboardList, FileText, FlaskConical, HeartPulse, Plus, Route, Siren } from 'lucide-react';
import type { ExamItem } from '../../hooks/useGestationData';
import { appointmentTitle, isConsultation } from '../../lib/appointments';
import { daysBetween, formatBR, localDay, parseLocalDate, parseTimestamp, toISODate } from '../../lib/dates';
import { buildFicha, missingFicha } from '../../lib/ficha';
import { isHighBloodPressure } from '../../lib/health';
import { journeySummary, type JourneyRow } from '../../lib/journeyPlan';
import { questionSpecialty, type SpecialtyId } from '../../data/specialties';
import type { CareView, Consultation, HealthMetric, PregnancyProfile, QuestionItem, SymptomItem } from '../../types';
import FeelingSheet from '../FeelingSheet';
import FichaPanel, { type FichaInput } from '../FichaBar';
import NavIcon from '../NavIcons';
import Sheet from '../Sheet';
import { canonSymptom } from '../../lib/symptomCanon';
import { isSolidaria } from '../../lib/couple';

// Cuidados numa página só e curta: a próxima consulta (e o que levar), dois
// atalhos de um toque (os dados da gestação, para responder na hora durante a
// consulta, e o relatório dos registros), os registros de saúde e o caminho
// para o pré-natal (que mora na Agenda) e para o parto.

const fmt = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
const inDays = (n: number) => (n === 0 ? 'hoje' : n === 1 ? 'amanhã' : `em ${n} dias`);

interface Props {
  /** Fora no modo cuidado. */
  onLabor?: () => void;
  onNewSymptom: () => void;
  profile: PregnancyProfile & { dumDate: string };
  consultations: Consultation[];
  questions: QuestionItem[];
  symptoms: SymptomItem[];
  metrics: HealthMetric[];
  exams: ExamItem[];
  journey: JourneyRow[];
  currentWeek: number;
  /** Algum sinal de alerta nos registros recentes. */
  alert: boolean;
  busy: boolean;
  onPrepare: (c: Consultation) => void;
  onReport: (specialty: SpecialtyId) => void;
  onSchedule: () => void;
  onOpenConsultation: (c: Consultation) => void;
  onOpen: (view: Exclude<CareView, 'inicio'>) => void;
  /** O pré-natal e os resultados moram na Agenda; aqui fica o caminho. */
  onPrenatal: () => void;
  /** No modo cuidado, o caminho leva só aos resultados. */
  care: boolean;
  onSaveFicha: (input: FichaInput) => Promise<boolean>;
}

export default function CareHome(props: Props) {
  const [sheet, setSheet] = useState<'dados' | 'alerta' | null>(null);
  const today = parseLocalDate(toISODate(new Date()));
  const next = props.consultations.filter(isConsultation).find(c => daysBetween(today, localDay(c.scheduled_at)) >= 0) ?? null;

  // Registros: as últimas 4 semanas de sintomas e a última medida.
  const recent = props.symptoms.filter(s => daysBetween(parseLocalDate(s.log_date.slice(0, 10)), today) <= 27);
  const top = [...recent.map(s => canonSymptom(s.symptom_name).name).reduce((m, n) => m.set(n, (m.get(n) ?? 0) + 1), new Map<string, number>()).entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const byDate = [...props.metrics].sort((a, b) => b.recorded_at.localeCompare(a.recorded_at));
  const weight = byDate.find(m => m.weight_kg !== null);
  const bp = byDate.find(m => m.systolic_bp !== null && m.diastolic_bp !== null);
  const highBp = bp ? isHighBloodPressure(bp.systolic_bp, bp.diastolic_bp) : false;

  const plan = journeySummary(props.journey, props.currentWeek);
  const missing = missingFicha(buildFicha(props.profile, props.metrics));

  return (
    <div className="space-y-4">
      {/* Antes de tudo: o que não espera a consulta. */}
      {!isSolidaria() && (
      <button type="button" onClick={() => setSheet('alerta')} className="w-full flex items-center justify-center gap-2 rounded-full bg-alert-soft text-alert px-4 py-3 text-[15px] font-extrabold transition active:scale-[0.98]">
        <Siren className="w-5 h-5" /> Estou sentindo algo
      </button>
      )}

      {/* 1. A próxima consulta e o que levar. */}
      <NextVisit next={next} today={today} questions={props.questions} onPrepare={props.onPrepare} onSchedule={props.onSchedule} onOpen={props.onOpenConsultation} />

      {/* 2. À mão em um toque: na consulta, quando perguntarem algo, os dados estão aqui. */}
      <div className={`grid gap-3 ${next ? 'grid-cols-1' : 'grid-cols-2'}`}>
        <Shortcut icon={<ClipboardList />} title="Dados da gestação" hint={missing.length ? 'Para completar' : 'Tipo sanguíneo, DPP…'} warn={missing.length > 0} onClick={() => setSheet('dados')} />
        {/* Com consulta marcada, o relatório sai de "Preparar a consulta". */}
        {!next && <Shortcut icon={<FileText />} title="Relatório" hint="O que levar" onClick={() => props.onReport('obstetra')} />}
      </div>

      {/* 3. Os registros de saúde. */}
      {!isSolidaria() && (
      <section aria-labelledby="registros-titulo">
        <h2 id="registros-titulo" className="sr-only">
          Seus registros
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <Tile
            icon={<Activity />}
            label="Sintomas"
            value={recent.length ? `${recent.length} ${recent.length === 1 ? 'registro' : 'registros'}` : 'Ainda não'}
            hint={recent.length ? `4 semanas${top ? ` · mais: ${top}` : ''}` : 'Toque em Registrar'}
            tone={props.alert ? 'alert' : undefined}
            onClick={() => props.onOpen('sintomas')}
          />
          <Tile
            icon={<HeartPulse />}
            label="Peso e pressão"
            value={weight ? `${fmt(weight.weight_kg!)} kg` : bp ? `${bp.systolic_bp}/${bp.diastolic_bp}` : 'Ainda não'}
            hint={bp && weight ? `${bp.systolic_bp}/${bp.diastolic_bp} mmHg${highBp ? ' · alta' : ''}` : weight ? formatBR(weight.recorded_at) : 'Toque em Registrar'}
            tone={highBp ? 'alert' : undefined}
            onClick={() => props.onOpen('medidas')}
          />
        </div>
      </section>
      )}

      {/* 4. O resto numa lista só: cada linha abre no lugar (ou leva à página dela). */}
      <ul aria-label="Mais de Cuidar" className="rounded-[24px] bg-surface/80 divide-y divide-line/60">
        <Link
          icon={props.care ? <FlaskConical /> : <Route />}
          title={props.care ? 'Resultados' : 'Pré-natal e exames'}
          hint={props.care ? `${props.exams.length} ${props.exams.length === 1 ? 'guardado' : 'guardados'}` : `Na Agenda · ${plan.done} de ${plan.dueByNow} feitos${plan.late > 0 ? ` · ${plan.late} para conversar` : ''}`}
          onClick={props.onPrenatal}
        />
        {props.onLabor && <Link icon={<NavIcon tab="parto" on={false} />} title="Parto" hint="Plano, mala, chutes e contrações" onClick={props.onLabor} />}
      </ul>

      {sheet === 'dados' && (
        <Sheet title="Dados da gestação" subtitle="Para responder na hora e no topo de todo relatório" onClose={() => setSheet(null)}>
          <FichaPanel profile={props.profile} metrics={props.metrics} busy={props.busy} onSave={props.onSaveFicha} />
        </Sheet>
      )}
      {sheet === 'alerta' && <FeelingSheet onClose={() => setSheet(null)} onNewSymptom={props.onNewSymptom} />}
    </div>
  );
}

/** A próxima consulta, compacta: a data num bloquinho, o nome, a hora e o que levar, com o "Preparar" ao lado. */
function NextVisit({ next, today, questions, onPrepare, onSchedule, onOpen }: { next: Consultation | null; today: Date; questions: QuestionItem[]; onPrepare: (c: Consultation) => void; onSchedule: () => void; onOpen: (c: Consultation) => void }) {
  const box = 'rounded-[24px] bg-gradient-to-br from-verde-soft via-verde-soft/60 to-azul-soft/40 p-3.5';
  if (!next) {
    return (
      <section aria-label="Próxima consulta" className={`${box} flex flex-wrap items-center gap-3`}>
        <span className="w-12 h-12 rounded-2xl bg-surface/80 text-verde-strong flex items-center justify-center shrink-0">
          <CalendarPlus className="w-5 h-5" />
        </span>
        <span className="flex-1 basis-44 min-w-0">
          <span className="block font-semibold text-ink leading-tight">Nenhuma consulta marcada</span>
          <span className="block text-[12.5px] text-ink-soft">O app lembra na véspera e ajuda a preparar.</span>
        </span>
        <button type="button" onClick={onSchedule} className="shrink-0 ml-auto inline-flex items-center gap-1 rounded-full bg-verde-strong text-on-accent px-3.5 py-2 text-[13px] font-bold">
          <Plus className="w-4 h-4" /> Agendar consulta
        </button>
      </section>
    );
  }
  const when = parseTimestamp(next.scheduled_at);
  const days = daysBetween(today, localDay(next.scheduled_at));
  const pending = questions.filter(q => !q.doctor_answer && questionSpecialty(q.specialty) === questionSpecialty(next.specialty)).length;
  return (
    <section aria-label="Próxima consulta" className={`${box} space-y-3`}>
      <button type="button" onClick={() => onOpen(next)} className="w-full flex items-center gap-3 text-left">
        <span className="w-12 shrink-0 rounded-2xl bg-surface/80 py-1.5 text-center leading-none" aria-hidden>
          <span className="block text-[10.5px] font-extrabold uppercase text-verde-strong">{when.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')}</span>
          <span className="block font-display text-[1.35rem] text-ink tabular mt-0.5">{when.getDate()}</span>
          <span className="block text-[10px] font-bold uppercase text-ink-mute mt-0.5">{when.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}</span>
        </span>
        <span className="flex-1 min-w-0">
          <span className="block text-[11.5px] font-extrabold uppercase tracking-wide text-verde-strong">Próxima consulta · {inDays(days)}</span>
          <span className="block font-display text-[1.15rem] leading-snug text-ink truncate">{appointmentTitle(next)}</span>
          <span className="block text-[13px] text-ink-soft truncate">
            {when.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
            {next.professional_name && ` · ${next.professional_name}`}
          </span>
        </span>
      </button>
      <div className="flex items-center gap-2 pl-[3.75rem]">
        <span className="flex-1 min-w-0 text-[12.5px] text-ink-soft">{pending ? `${pending} ${pending === 1 ? 'dúvida anotada' : 'dúvidas anotadas'}` : 'Nenhuma dúvida ainda'}</span>
        <button type="button" onClick={() => onPrepare(next)} className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-verde-strong text-on-accent px-3.5 py-2 text-[13px] font-bold">
          <FileText className="w-4 h-4" /> Preparar a consulta
        </button>
      </div>
    </section>
  );
}

function Tile({ icon, label, value, hint, tone, onClick }: { icon: React.ReactNode; label: string; value: string; hint: string; tone?: 'alert'; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="text-left rounded-[24px] bg-surface/80 p-4 min-w-0 transition active:scale-[0.98]">
      <span className={`flex items-center gap-1.5 text-[12px] font-extrabold uppercase tracking-wide [&_svg]:w-4 [&_svg]:h-4 ${tone === 'alert' ? 'text-alert' : 'text-verde-strong'}`}>
        {icon} {label}
      </span>
      <span className="block font-display text-[1.35rem] leading-tight text-ink tabular mt-1.5 truncate">{value}</span>
      <span className={`block text-[12.5px] truncate ${tone === 'alert' ? 'text-alert font-semibold' : 'text-ink-soft'}`}>{hint}</span>
    </button>
  );
}

/** Uma linha da lista que leva a outra página. */
function Link({ icon, title, hint, onClick }: { icon: React.ReactNode; title: string; hint: string; onClick: () => void }) {
  return (
    <li>
      <button type="button" onClick={onClick} className="w-full flex items-center gap-3 px-4 py-3.5 text-left">
        <RowIcon>{icon}</RowIcon>
        <span className="flex-1 min-w-0">
          <span className="block font-semibold text-ink">{title}</span>
          <span className="block text-[12.5px] text-ink-soft truncate">{hint}</span>
        </span>
        <ChevronRight className="w-4 h-4 text-ink-mute shrink-0" />
      </button>
    </li>
  );
}

function RowIcon({ children }: { children: React.ReactNode }) {
  return <span className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 [&_svg]:w-[18px] [&_svg]:h-[18px] bg-verde-soft text-verde-strong`}>{children}</span>;
}

/** Atalho de um toque, logo abaixo da consulta. */
function Shortcut({ icon, title, hint, warn, onClick }: { icon: React.ReactNode; title: string; hint: string; warn?: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex items-center gap-2.5 rounded-[20px] bg-surface/80 px-3 py-3 text-left min-w-0 transition active:scale-[0.98]">
      <RowIcon>{icon}</RowIcon>
      <span className="flex-1 min-w-0">
        <span className="block text-[14px] font-semibold text-ink leading-tight">{title}</span>
        <span className={`block text-[12.5px] truncate ${warn ? 'text-warn font-semibold' : 'text-ink-soft'}`}>{hint}</span>
      </span>
    </button>
  );
}
