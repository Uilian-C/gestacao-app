import type { ReactNode } from 'react';

// Oito atalhos, sempre nos mesmos lugares: quem usa pouco descobre o que o app
// faz, quem usa muito decora onde fica.

export interface ShortcutItem {
  label: string;
  icon: ReactNode;
  tone: string;
  onClick: () => void;
}

export default function Shortcuts({ items }: { items: ShortcutItem[] }) {
  return (
    <nav aria-label="Atalhos" className="grid grid-cols-4 gap-x-1 gap-y-3 rounded-[28px] bg-surface/80 px-2 py-3">
      {items.map(i => (
        <button key={i.label} type="button" onClick={i.onClick} className="flex flex-col items-center gap-1 text-center transition active:scale-95">
          <span className={`w-11 h-11 rounded-2xl flex items-center justify-center [&_svg]:w-5 [&_svg]:h-5 ${i.tone}`} aria-hidden>
            {i.icon}
          </span>
          <span className="text-[11.5px] font-bold leading-tight text-ink-soft">{i.label}</span>
        </button>
      ))}
    </nav>
  );
}
