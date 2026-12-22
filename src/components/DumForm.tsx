import { useState } from 'react';
import { isSolidaria } from '../lib/couple';
import { parseLocalDate, toISODate } from '../lib/dates';
import { inputClass } from './styles';
import { Button } from './ui';

/** A gestação conta a partir da DUM; na barriga solidária, pergunta-se a data prevista (DUM = data prevista - 280 dias). */
const shift = (iso: string, days: number) => {
  const d = parseLocalDate(iso);
  return toISODate(new Date(d.getFullYear(), d.getMonth(), d.getDate() + days));
};

export function DumForm({ initial, onSave, onCancel }: { initial?: string; onSave: (iso: string) => void; onCancel?: () => void }) {
  const due = isSolidaria();
  const [value, setValue] = useState(initial ? (due ? shift(initial, 280) : initial) : '');
  const today = toISODate(new Date());
  return (
    <form
      onSubmit={e => {
        e.preventDefault();
        if (value) onSave(due ? shift(value, -280) : value);
      }}
      className="flex flex-col sm:flex-row sm:items-end gap-3 bg-surface rounded-2xl p-4"
    >
      <div className="flex-1 space-y-1.5">
        <label htmlFor="dum" className="text-sm font-semibold text-ink-soft block">{due ? 'Data prevista do parto' : 'Data da última menstruação (DUM)'}</label>
        <input id="dum" type="date" required min={due ? shift(today, -30) : undefined} max={due ? shift(today, 280) : today} value={value} onChange={e => setValue(e.target.value)} className={inputClass} />
        <p className="text-xs text-ink-mute">{due ? 'A que o pré-natal de quem carrega o bebê informou.' : 'Se o obstetra corrigiu a idade gestacional pelo ultrassom, use a DUM corrigida.'}</p>
      </div>
      <div className="flex gap-2">
        {onCancel && <Button tone="ghost" onClick={onCancel}>Cancelar</Button>}
        <Button type="submit">{due ? 'Salvar data' : 'Salvar DUM'}</Button>
      </div>
    </form>
  );
}
