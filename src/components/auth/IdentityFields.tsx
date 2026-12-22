import { useState } from 'react';
import { Check } from 'lucide-react';
import { COUPLE_COLORS, MAX_CALLED, type CoupleColor } from '../../lib/couple';
import { inputClass } from '../styles';

const COMMON = ['Mamãe', 'Papai'];

/** "Como o bebê vai te chamar?" e a cor de cada pessoa, no cadastro e no Nosso espaço. */
export default function IdentityFields({ called, onCalled, color, onColor, taken }: { called: string; onCalled: (v: string) => void; color: CoupleColor | null; onColor: (v: CoupleColor) => void; taken?: CoupleColor | null }) {
  const [other, setOther] = useState(() => !!called && !COMMON.includes(called));
  const chip = (on: boolean) => `rounded-full px-4 py-2 text-sm font-bold transition ${on ? 'bg-brand text-on-accent' : 'bg-surface-2 text-ink-soft hover:text-ink'}`;
  return (
    <div className="space-y-4">
      <div className="space-y-2 text-center">
        <p className="text-sm font-medium text-ink-soft">Como o bebê vai te chamar?</p>
        <div className="flex flex-wrap justify-center gap-1.5" role="group" aria-label="Como o bebê vai te chamar">
          {COMMON.map(name => (
            <button key={name} type="button" aria-pressed={!other && called === name} className={chip(!other && called === name)} onClick={() => (setOther(false), onCalled(name))}>
              {name}
            </button>
          ))}
          <button type="button" aria-pressed={other} className={chip(other)} onClick={() => (setOther(true), COMMON.includes(called) && onCalled(''))}>
            Outro
          </button>
        </div>
        {other && <input aria-label="Outro nome" autoFocus className={inputClass} value={called} maxLength={MAX_CALLED} onChange={e => onCalled(e.target.value)} placeholder="Ex.: Mamãe Bia, Papi, Mainha..." />}
      </div>
      <div className="space-y-2 text-center">
        <p className="text-sm font-medium text-ink-soft">Sua cor</p>
        <div className="flex justify-center gap-2.5" role="group" aria-label="Sua cor">
          {COUPLE_COLORS.map(c => (
            <button
              key={c.id}
              type="button"
              aria-label={c.id === taken ? `${c.label} (já é da outra pessoa)` : c.label}
              aria-pressed={color === c.id}
              disabled={c.id === taken}
              onClick={() => onColor(c.id)}
              style={{ backgroundColor: c.swatch }}
              className={`w-9 h-9 rounded-full flex items-center justify-center text-white transition disabled:opacity-20 ${color === c.id ? 'ring-2 ring-offset-2 ring-offset-surface ring-ink' : ''}`}
            >
              {color === c.id && <Check className="w-4 h-4" aria-hidden />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
