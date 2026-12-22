import { BookHeart, Camera, Mail, Phone } from 'lucide-react';
import type { BabyTone } from '../../content/babyTones';
import type { Folder } from '../../hooks/useGestationData';
import { daysBetween, formatBR, gestationalAge, parseLocalDate, toISODate } from '../../lib/dates';
import BabyArt from '../BabyArt';
import BrandMark from '../BrandMark';

// O Início depois do nascimento: as contagens acabam, o coração continua
// batendo com o bebê, e o que fica à mão é guardar a chegada e rever o livro.

interface Props {
  bornOn: string;
  dumDate: string | null;
  babyName: string | null;
  tone: BabyTone;
  onWrite: (folder: Folder) => void;
  onBook: () => void;
  onSettings: () => void;
}

export default function BornHome({ bornOn, dumDate, babyName, tone, onWrite, onBook, onSettings }: Props) {
  const days = daysBetween(parseLocalDate(bornOn), parseLocalDate(toISODate(new Date())));
  const atBirth = dumDate ? gestationalAge(dumDate, parseLocalDate(bornOn)) : null;
  return (
    <div className="space-y-6">
      <section aria-labelledby="nasceu-titulo" className="relative pt-4 text-center">
        <BabyArt week={40} beat tone={tone} className="mx-auto w-44 h-44" />
        <h2 id="nasceu-titulo" className="mt-3 font-display text-[1.8rem] leading-tight text-ink">
          {babyName ? `${babyName} chegou` : 'O bebê chegou'}
        </h2>
        <p className="mt-1 text-[14.5px] text-ink-soft">
          {formatBR(bornOn)}
          {atBirth ? ` · com ${atBirth.weeks} semanas` : ''}
          {days > 0 ? ` · ${days} ${days === 1 ? 'dia' : 'dias'} de vida` : ' · hoje'}
        </p>
      </section>

      <section aria-label="Guardar" className="grid gap-2.5">
        <Action icon={<Camera />} title="Guardar a chegada" text="A primeira foto, o peso, como foi o dia." onClick={() => onWrite('momento')} />
        <Action icon={<Mail />} title="Escrever uma carta" text="Para o bebê ler quando crescer." onClick={() => onWrite('carta')} />
        <Action icon={<BookHeart />} title="O livro de vocês" text="A espera inteira, do começo à chegada." onClick={onBook} />
      </section>

      <p className="flex gap-2 rounded-2xl bg-surface/80 px-4 py-3 text-[13px] leading-relaxed text-ink-soft">
        <Phone className="w-4 h-4 mt-0.5 shrink-0 text-rosa-strong" />
        <span>Depois do parto também há sinais de alerta: sangramento forte, febre, dor no peito, falta de ar ou tristeza que não passa. Procurem atendimento (SAMU 192) ou o CVV (188).</span>
      </p>

      <p className="flex items-center justify-center gap-2 text-[12.5px] text-ink-mute">
        <BrandMark className="w-5 h-5" />
        <button type="button" onClick={onSettings} className="underline underline-offset-2">
          Corrigir o dia do nascimento
        </button>
      </p>
    </div>
  );
}

function Action({ icon, title, text, onClick }: { icon: React.ReactNode; title: string; text: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex items-center gap-3 rounded-[24px] bg-surface/80 p-4 text-left transition active:scale-[0.99]">
      <span className="w-11 h-11 shrink-0 rounded-2xl bg-rosa-soft text-rosa-strong flex items-center justify-center [&_svg]:w-5 [&_svg]:h-5">{icon}</span>
      <span className="min-w-0">
        <span className="block font-bold text-ink">{title}</span>
        <span className="block text-[13px] text-ink-soft">{text}</span>
      </span>
    </button>
  );
}
