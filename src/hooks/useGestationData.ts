import type { Espera } from '../lib/espera';
import { useCallback, useEffect, useState } from 'react';
import type { BabyTone } from '../content/babyTones';
import type { Celebration } from '../lib/celebrations';
import { api, ApiError } from '../api';
import type { BirthPlanRecord, Consultation, Contraction, HealthMetric, KickSession, PartnerComment, PartnerTask, PregnancyProfile, QuestionItem, SymptomItem } from '../types';
import type { PlanWeeks } from '../lib/journeyPlan';

export interface GestationData {
  profile: PregnancyProfile;
  symptoms: SymptomItem[];
  questions: QuestionItem[];
  tasks: PartnerTask[];
  comments: PartnerComment[];
  metrics: HealthMetric[];
  consultations: Consultation[];
  /** A migração 002 ainda não foi aplicada: consultas e campos novos ficam desligados. */
  migrationPending: boolean;
  kickSessions: KickSession[];
  contractions: Contraction[];
  birthPlan: BirthPlanRecord | null;
  /** A migração 004 (kit do parto) já foi aplicada. */
  laborAvailable: boolean;
  /** Itens marcados como feitos: jornada do pré-natal e mala da maternidade. */
  checks: CheckItem[];
  /** A migração 007 já foi aplicada. */
  checksAvailable: boolean;
  /** Momentos: os compartilhados e os particulares de quem está logado. */
  journal: JournalEntry[];
  journalAvailable: boolean;
  /** A migração 012 (pastas e fotos do diário) já foi aplicada. */
  photosAvailable?: boolean;
  /** Check-ins do dia dos dois, últimos 60 dias (migração 014). */
  checkins?: Checkin[];
  checkinAvailable?: boolean;
  /** A migração 016 já rodou: "quem vai" nos agendamentos. */
  attendeesAvailable?: boolean;
  hugs?: Hug[];
  /** A migração 017 já rodou: lembrete nas tarefas. */
  taskRemindersAvailable?: boolean;
  /** A migração 018 já rodou: lembretes com hora. */
  timedRemindersAvailable?: boolean;
  /** Exames e ultrassons: os compartilhados e os particulares de quem está logado. */
  exams: ExamItem[];
  /** A migração 010 já foi aplicada. */
  examsAvailable: boolean;
  /** Itens que o casal pôs na mala ou na jornada. */
  listItems: ListItem[];
  /** Itens da lista padrão que não se aplicam a este casal. */
  hiddenItems: Array<{ list: 'prenatal' | 'mala'; item_id: string }>;
  /** Reações e conversas (só as de registros que esta pessoa vê). */
  reactions: Reaction[];
  threads: ThreadComment[];
  /** A migração 011 já foi aplicada. */
  socialAvailable: boolean;
  /** Semanas da jornada ajustadas pelo casal (migração 019). */
  planWeeks?: PlanWeeks[];
  planWeeksAvailable?: boolean;
  /** A migração 020 já rodou: o combinado com a equipe em cada item. */
  planNotesAvailable?: boolean;
  /** Tom do bebê desenhado (migração 024); null é o tom neutro. */
  babyTone?: BabyTone | null;
  /** Nome do bebê (migração 025) e quando foi escolhido (migração 027). */
  babyName?: string | null;
  /** Gêmeos (migração 037): o nome do segundo bebê. */
  baby2Name?: string | null;
  /** O livro impresso em pré-venda (migração 038): a reserva e quem da família quer presentear; null antes da migração. */
  book?: { order: BookOrder | null; gifts: Array<{ name: string; mine: boolean }> } | null;
  babyNameAt?: string | null;
  /** Celebrações (migração 028); null antes da migração. */
  celebrations?: Celebration[] | null;
  /** Modo cuidado (migração 029): o dia em que foi ligado; null desligado. */
  careSince?: string | null;
  /** O dia do nascimento (migração 040); null enquanto esperam. */
  bornOn?: string | null;
  /** Ideias de nome do bebê (migração 026); null antes da migração. */
  nameIdeas?: NameIdea[] | null;
  /** A espera: menino ou menina, o plano e o bolão (migração 035); null antes da migração. */
  espera?: Espera | null;
}

export interface ListItem {
  id: string;
  list: 'prenatal' | 'mala';
  title: string;
  bag_group: 'mae' | 'bebe' | 'acompanhante' | null;
  week: number | null;
  created_by: 'mae' | 'pai';
}

export type ReactionKind = 'abraco' | 'forca' | 'aqui' | 'festa';
export type SocialTarget = 'entry' | 'exam' | 'symptom' | 'task';

/** Uma ideia de nome do bebê (migração 026): quem sugeriu e quem curtiu. */
export interface NameIdea {
  id: string;
  name: string;
  author_role: 'mae' | 'pai' | 'familia';
  author_id: string;
  mine: boolean;
  created_at: string;
  likes: Array<{ user_id: string; author_role: 'mae' | 'pai' | 'familia'; mine: boolean }>;
  /** O porquê do nome (migração 027). */
  note?: string | null;
  /** Para quem é o nome e se está na lista final (migração 035). */
  for_sex?: 'menina' | 'menino' | 'ambos';
  finalist?: boolean;
  /** A conversa sobre o nome (migração 027). */
  comments?: Array<{ id: string; user_id: string; author_role: 'mae' | 'pai' | 'familia'; body: string; mine: boolean; created_at: string }>;
}

export interface Reaction {
  target_type: SocialTarget;
  target_id: string;
  kind: ReactionKind;
  /** 'familia': um familiar (migração 023), achado por `author_id`. */
  author_role: 'mae' | 'pai' | 'familia';
  author_id?: string | null;
  mine: boolean;
}

export interface ThreadComment {
  id: string;
  target_type: 'entry' | 'exam';
  target_id: string;
  body: string;
  /** 'familia': um familiar (migração 023), achado por `author_id`. */
  author_role: 'mae' | 'pai' | 'familia';
  author_id?: string | null;
  mine: boolean;
  created_at: string;
}

export interface ExamFile {
  id: string;
  content_type: string;
  size: number;
}

export type ExamKind = 'ultrassom' | 'exame' | 'outro';

export interface ExamItem {
  id: string;
  kind: ExamKind;
  title: string;
  exam_date: string;
  /** Item da jornada do pré-natal a que o exame corresponde. */
  plan_item: string | null;
  notes: string | null;
  visibility: 'private' | 'shared';
  author_role: 'mae' | 'pai';
  mine: boolean;
  created_at: string;
  files: ExamFile[];
  /** Agendamento de onde veio o resultado (migração 013). */
  appointment_id?: string | null;
}

export interface JournalEntry {
  id: string;
  entry_date: string;
  body: string;
  visibility: Visibility;
  remind_on: string | null;
  /** Dia e hora do lembrete (migração 018). */
  remind_at?: string | null;
  author_role: 'mae' | 'pai';
  /** Escrito por quem está logado (só esses podem ser apagados). */
  mine: boolean;
  created_at: string;
  /** Pasta do fichário (antes da migração 012, tudo é "momento"). */
  folder: Folder;
  /** Fotos do registro; `thumb` diz se há miniatura para as listas. */
  photos: EntryPhoto[];
  /** A segunda voz (migração 030): o que a outra pessoa sentiu, no mesmo registro. */
  voice_body?: string | null;
  voice_role?: 'mae' | 'pai' | null;
  voice_at?: string | null;
  /** A segunda voz é de quem está logado. */
  voice_mine?: boolean | null;
  /** A primeira vez de um marco que este registro guardou (migração 031). */
  first_time?: string | null;
}

/** Só eu, nós dois, ou nós dois e a família (migração 023). */
export type Visibility = 'private' | 'shared' | 'family';

export type Mood = 'otima' | 'bem' | 'cansada' | 'enjoada' | 'ansiosa';

/** A reserva do livro impresso (nada é cobrado: é uma pré-venda). */
export interface BookOrder {
  model: 'livreto' | 'classico' | 'caixa';
  period: 'tudo' | 'trimestre1' | 'trimestre2' | 'trimestre3';
  include: Record<string, boolean>;
  coverTitle: string;
  coverTone: string | null;
  coverPhoto: string | null;
  dedication: string | null;
  pages: number;
  priceCents: number;
  at: string;
}

export interface Checkin {
  day: string;
  mood: Mood;
  author_role: 'mae' | 'pai';
  mine: boolean;
}

/** Abraço do cartão "Vocês dois hoje": o dia e se veio para quem está logado. */
export interface Hug {
  day: string;
  toMe: boolean;
}

export type Folder = 'momento' | 'dia' | 'ideia' | 'carta' | 'barriga';

export interface EntryPhoto {
  id: string;
  thumb: boolean;
  /** É um vídeo (a miniatura é a capa). */
  video?: boolean;
}

export interface CheckItem {
  list: 'prenatal' | 'mala';
  item_id: string;
  done_at: string;
}

const fetchAll = () => api.data<GestationData>();

export type LoadState = 'loading' | 'ready' | 'error';

export function useGestationData(onAccessLost: () => void, initial?: unknown) {
  // Os dados que vieram junto com a abertura (/api/family) evitam uma segunda chamada.
  const [data, setData] = useState<GestationData | null>((initial as GestationData | undefined) ?? null);
  const [loadState, setLoadState] = useState<LoadState>(initial ? 'ready' : 'loading');
  const [attempt, setAttempt] = useState(initial ? -1 : 0);

  useEffect(() => {
    if (attempt < 0) return;
    let cancelled = false;
    fetchAll()
      .then(result => {
        if (cancelled) return;
        setData(result);
        setLoadState('ready');
      })
      .catch(err => {
        console.error(err);
        if (cancelled) return;
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) onAccessLost();
        else setLoadState('error');
      });
    return () => {
      cancelled = true;
    };
  }, [attempt, onAccessLost]);

  /** Recarrega depois de uma alteração. Lança o erro para quem chamou mostrar o aviso. */
  const refresh = useCallback(async () => {
    setData(await fetchAll());
  }, []);

  /** Troca pelos dados que o servidor devolveu junto com a gravação. */
  const replace = useCallback((next: unknown) => setData(next as GestationData), []);

  /** Mostra a mudança na hora, antes de o servidor confirmar. */
  const patch = useCallback((fn: (d: GestationData) => GestationData) => setData(d => (d ? fn(d) : d)), []);

  const retry = useCallback(() => {
    setLoadState('loading');
    setAttempt(a => Math.max(0, a) + 1);
  }, []);

  return { data, loadState, refresh, replace, patch, retry };
}
