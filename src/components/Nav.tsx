import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { SAVED_EVENT } from '../lib/feel';
import BrandMark from './BrandMark';
import NavIcon from './NavIcons';
import type { Tab } from '../types';

const TAB_LABEL: Record<Tab, string> = { inicio: 'Hoje', diario: 'Livro', agenda: 'Agenda', cuidados: 'Cuidar', parto: 'Parto' };

// Três lugares. A Agenda e o Parto são páginas que abrem de Cuidar.
const TABS: Array<{ id: Tab }> = [{ id: 'inicio' }, { id: 'diario' }, { id: 'cuidados' }];

/**
 * Abas em pílula no computador; no celular, uma barra flutuante ao alcance do polegar, com o Registrar
 * num círculo ao lado.
 * A aba ativa ganha a cor dela (ver data-aba no index.css), ícone cheio e nome em negrito.
 * Quando há carinho novo (o outro postou ou comentou), o ícone dá a batida do
 * Tumtum de vez em quando, com um pontinho rosa, no lugar de um número.
 * No computador, o "Registrar" fica no fim da fileira.
 */
export default function Nav({ active, onChange, onRecord, badges, pulse = {}, quiet = false }: { active: Tab; onChange: (tab: Tab) => void; onRecord?: () => void; badges: Partial<Record<Tab, number>>; pulse?: Partial<Record<Tab, boolean>>; /** Modo cuidado: nada bate. */ quiet?: boolean }) {
  const tabs = TABS;
  const [beats, setBeats] = useState(0);
  useEffect(() => {
    if (quiet) return;
    const beat = () => setBeats(n => n + 1);
    window.addEventListener(SAVED_EVENT, beat);
    return () => window.removeEventListener(SAVED_EVENT, beat);
  }, [quiet]);
  // A Agenda e o Parto moram em Cuidar: a aba dele continua acesa nelas.
  const here: Tab = active === 'agenda' || active === 'parto' ? 'cuidados' : active;
  return (
    <>
      <nav className="no-print hidden md:block sticky top-0 z-30 bg-canvas/85 backdrop-blur-md" aria-label="Seções">
        <div className="max-w-5xl mx-auto px-6 py-3 flex gap-1.5">
          {tabs.map(t => {
            const on = here === t.id;
            return (
              <button
                key={t.id}
                onClick={() => onChange(t.id)}
                aria-current={on ? 'page' : undefined}
                className={`relative flex items-center gap-2 px-4 py-2 rounded-full text-sm transition [&_svg]:w-[18px] [&_svg]:h-[18px] ${on ? 'bg-brand-soft text-brand-strong font-bold shadow-soft' : 'font-medium text-ink-mute hover:text-ink hover:bg-surface'}`}
              >
                <span className={pulse[t.id] && !on ? 'tt-menu-batida' : undefined}>
                  <NavIcon tab={t.id} on={on} />
                </span>
                {TAB_LABEL[t.id]}
                {pulse[t.id] && !on && <span className="w-2 h-2 rounded-full bg-rosa" aria-label="novidades" />}
                {!!badges[t.id] && <span className="min-w-5 h-5 px-1.5 rounded-full bg-warm text-on-accent text-[11px] font-semibold flex items-center justify-center tabular">{badges[t.id]}</span>}
              </button>
            );
          })}
          {onRecord && (
            <button type="button" onClick={onRecord} className="tt-registrar relative ml-auto flex items-center gap-1.5 h-9 pl-3 pr-4 rounded-full text-white text-sm font-extrabold transition active:scale-95 hover:brightness-110">
              <BrandMark className="w-5 h-5 [&_stop]:[stop-color:#fff]" /> Registrar
            </button>
          )}
        </div>
      </nav>

      <nav className="no-print md:hidden fixed inset-x-3 z-40 flex gap-2" style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 10px)' }} aria-label="Seções">
        <div className="flex-1 grid grid-cols-3 px-1 py-1.5 rounded-[26px] bg-surface/95 backdrop-blur-md shadow-lift">
          {tabs.map(t => {
            const on = here === t.id;
            return (
              <button
                key={t.id}
                onClick={() => onChange(t.id)}
                aria-current={on ? 'page' : undefined}
                className={`relative flex flex-col items-center gap-1 py-1.5 text-[11px] transition [&_svg]:w-[23px] [&_svg]:h-[23px] ${on ? 'text-brand-strong font-extrabold' : 'text-ink-mute font-semibold'}`}
              >
                <span className={`flex items-center justify-center w-12 h-8 rounded-full transition ${on ? 'bg-brand-soft' : ''} ${pulse[t.id] && !on ? 'tt-menu-batida text-rosa' : ''}`}>
                  <NavIcon tab={t.id} on={on} />
                </span>
                {TAB_LABEL[t.id]}
                {pulse[t.id] && !on && <span className="absolute top-1 right-[calc(50%-18px)] w-2 h-2 rounded-full bg-rosa ring-2 ring-surface" aria-label="novidades" />}
                {!!badges[t.id] && <span aria-label={`${badges[t.id]} ${badges[t.id] === 1 ? 'tarefa atrasada' : 'tarefas atrasadas'}`} className="absolute top-0.5 right-[calc(50%-22px)] min-w-4 h-4 px-1 rounded-full bg-warm text-on-accent text-[10px] font-semibold ring-2 ring-surface flex items-center justify-center tabular">{badges[t.id]}</span>}
              </button>
            );
          })}
        </div>
        {/* Guardar é uma ação, não um lugar: o coração do Tumtum fica ao lado, ao alcance do polegar. */}
        {onRecord && (
          <button type="button" onClick={onRecord} aria-label="Registrar" className="tt-registrar relative shrink-0 self-center w-[72px] h-[72px] rounded-full flex items-center justify-center transition active:scale-95">
            {/* A chave troca a cada coisa guardada, e a batida recomeça. */}
            <span key={beats} data-batidas={beats} className={beats ? 'tt-bate-duas' : undefined}>
              <BrandMark className="w-11 h-11 [&_stop]:[stop-color:#fff]" />
            </span>
            <span className="absolute right-3 bottom-3 w-[18px] h-[18px] rounded-full bg-white text-[#c22f63] flex items-center justify-center" aria-hidden>
              <Plus className="w-3.5 h-3.5" strokeWidth={3.5} />
            </span>
          </button>
        )}
      </nav>
    </>
  );
}
