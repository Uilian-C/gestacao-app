import { useState } from 'react';
import { isSolidaria } from '../lib/couple';
import { dumFrom, shiftISO, toISODate, type DatingMethod } from '../lib/dates';
import { inputClass } from './styles';
import { Button, Segmented } from './ui';

const LABEL: Record<DatingMethod, string> = { dum: 'Data da última menstruação (DUM)', dpp: 'Data prevista do parto', ultrassom: 'Dia do ultrassom' };
const HINT: Record<DatingMethod, string> = {
  dum: 'O primeiro dia dela. Se o obstetra corrigiu a idade pelo ultrassom, escolha "Ultrassom".',
  dpp: 'A que o pré-natal informou.',
  ultrassom: 'Copie do laudo a data do exame e a idade gestacional daquele dia.',
};

/** A gestação conta a partir da DUM; quem só sabe a data prevista ou tem o ultrassom informa o que tem. Na barriga solidária não se pergunta a DUM. */
export function DumForm({ initial, onSave, onCancel }: { initial?: string; onSave: (iso: string) => void; onCancel?: () => void }) {
  const solidaria = isSolidaria();
  const [method, setMethod] = useState<DatingMethod>(solidaria ? 'dpp' : 'dum');
  const [value, setValue] = useState(initial ? (solidaria ? shiftISO(initial, 280) : initial) : '');
  const [weeks, setWeeks] = useState('');
  const [days, setDays] = useState('0');
  const today = toISODate(new Date());
  const range = method === 'dpp' ? { min: shiftISO(today, -30), max: shiftISO(today, 280) } : { min: undefined, max: today };
  return (
    <form
      onSubmit={e => {
        e.preventDefault();
        if (value) onSave(dumFrom(method, value, Number(weeks), Number(days)));
      }}
      className="space-y-3 bg-surface rounded-2xl p-4 text-left"
    >
      <Segmented
        label="Como vocês sabem o tempo de gestação"
        size="sm"
        value={method}
        onChange={m => {
          setMethod(m);
          setValue('');
        }}
        options={[...(solidaria ? [] : [{ value: 'dum' as const, label: 'Menstruação' }]), { value: 'dpp' as const, label: 'Data do parto' }, { value: 'ultrassom' as const, label: 'Ultrassom' }]}
      />
      <div className="space-y-1.5">
        <label htmlFor="dum" className="text-sm font-semibold text-ink-soft block">{LABEL[method]}</label>
        <input id="dum" type="date" required min={range.min} max={range.max} value={value} onChange={e => setValue(e.target.value)} className={inputClass} />
      </div>
      {method === 'ultrassom' && (
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm font-semibold text-ink-soft space-y-1.5 block">
            Semanas no exame
            <input type="number" inputMode="numeric" required min={4} max={42} value={weeks} onChange={e => setWeeks(e.target.value)} className={inputClass} />
          </label>
          <label className="text-sm font-semibold text-ink-soft space-y-1.5 block">
            e dias
            <input type="number" inputMode="numeric" required min={0} max={6} value={days} onChange={e => setDays(e.target.value)} className={inputClass} />
          </label>
        </div>
      )}
      <p className="text-xs text-ink-mute">{HINT[method]}</p>
      <div className="flex gap-2 justify-end">
        {onCancel && <Button tone="ghost" onClick={onCancel}>Cancelar</Button>}
        <Button type="submit">{method === 'dum' ? 'Salvar DUM' : 'Salvar data'}</Button>
      </div>
    </form>
  );
}
