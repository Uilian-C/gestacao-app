import { useContext, useState } from 'react';
import { Check, PartyPopper, Sparkles } from 'lucide-react';
import type { JournalEntry, Folder } from '../hooks/useGestationData';
import type { FirstTimeId } from '../content/firstTimes';
import { daysTo, type Celebration } from '../lib/celebrations';
import { firstTimesAlbum } from '../lib/firstTimes';
import { BabyNameContext } from '../lib/baby';
import FirstTimes from './FirstTimes';
import Sheet from './Sheet';

// Os marcos, no alto da história: o que vem (as celebrações marcadas e a
// próxima primeira vez), o que já foi guardado e o álbum inteiro. É por aqui
// que uma festa ou um "primeiro chute" vira página do livro.

interface Props {
  journal: JournalEntry[];
  dumDate: string;
  /** Null ou ausente antes da migração 028. */
  celebrations?: Celebration[] | null;
  onOpenCelebration?: (id: string) => void;
  onCelebrations: () => void;
  onWrite: (folder?: Folder, idea?: string, firstTime?: FirstTimeId) => void;
  onOpenEntry: (id: string) => void;
}

const inDays = (n: number | null) => (n === null ? 'sem data' : n === 0 ? 'hoje' : n === 1 ? 'amanhã' : `em ${n} dias`);

export default function Milestones(props: Props) {
  const babyName = useContext(BabyNameContext);
  const [album, setAlbum] = useState(false);
  const cards = firstTimesAlbum(props.journal, babyName);
  const done = cards.filter(c => c.done);
  const parties = (props.celebrations ?? [])
    .map(c => ({ c, days: daysTo(c.event_at) }))
    .filter(x => x.days === null || x.days >= 0)
    .sort((a, b) => (a.days ?? 999) - (b.days ?? 999))
    .slice(0, 3);
  const write = (c: (typeof cards)[number]) => props.onWrite(c.ft.id === 'barriga' ? 'barriga' : 'momento', c.ft.starter, c.ft.id);

  const pill = 'inline-flex items-center gap-1.5 rounded-full bg-surface/80 px-3 py-1.5 text-[12.5px] font-bold text-ink-soft transition active:scale-95';
  return (
    <section aria-label="Marcos" className="space-y-2">
      {(parties.length > 0 || done.length > 0) && (
      <div className="-mx-4 px-4 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <ul className="flex gap-2 w-max">
        {parties.map(({ c, days }) => (
          <Card key={c.id} tone="bg-rosa-soft text-rosa-strong" icon={<PartyPopper />} title={c.title} hint={inDays(days)} onClick={() => props.onOpenCelebration?.(c.id)} />
        ))}
        {done.slice(-3).reverse().map(c => (
          <Card key={c.ft.id} tone="bg-verde-soft text-verde-strong" icon={<Check />} title={c.ft.title} hint="guardado" onClick={() => (c.entry ? props.onOpenEntry(c.entry.id) : setAlbum(true))} />
        ))}
      </ul>
      </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" aria-label="Abrir o álbum das primeiras vezes" onClick={() => setAlbum(true)} className={pill}>
          <Sparkles className="w-3.5 h-3.5 text-lilas-strong" aria-hidden /> Primeiras vezes · {done.length} de {cards.length}
        </button>
        {props.celebrations && (
          <button type="button" aria-label="Celebrações: ver e planejar" onClick={props.onCelebrations} className={pill}>
            <PartyPopper className="w-3.5 h-3.5 text-rosa-strong" aria-hidden /> Celebrações
          </button>
        )}
      </div>
      {album && (
        <Sheet title="Primeiras vezes" subtitle="O álbum dos marcos de vocês" onClose={() => setAlbum(false)}>
          <FirstTimes cards={cards} onWrite={write} onOpenEntry={id => (setAlbum(false), props.onOpenEntry(id))} />
        </Sheet>
      )}
    </section>
  );
}

function Card({ tone, icon, title, hint, label, onClick }: { tone: string; icon: React.ReactNode; title: string; hint: string; label?: string; onClick: () => void }) {
  return (
    <li>
      <button type="button" onClick={onClick} aria-label={label} className={`flex h-full w-[118px] flex-col gap-1 rounded-[20px] p-3 text-left transition active:scale-95 [&_svg]:w-4 [&_svg]:h-4 ${tone}`}>
        <span aria-hidden>{icon}</span>
        <span className="text-[13px] font-extrabold leading-tight text-ink line-clamp-2">{title}</span>
        <span className="mt-auto text-[11.5px] font-bold leading-tight">{hint}</span>
      </button>
    </li>
  );
}
