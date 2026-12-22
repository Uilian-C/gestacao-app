import { useEffect } from 'react';
import type { FamilyMember } from '../api';
import { setCouple, type Journey } from '../lib/couple';

/**
 * Os nomes e as cores do casal aberto: os textos leem de lib/couple.ts e as cores
 * saem dos atributos data-cor-* (index.css).
 */
export function useCoupleLook(members: FamilyMember[], journey: Journey | undefined) {
  // Durante o desenho da tela, para os filhos já lerem os nomes certos.
  setCouple(members, journey);
  const mae = members.find(m => m.role === 'mae')?.color ?? '';
  const pai = members.find(m => m.role === 'pai')?.color ?? '';
  const eu = members.find(m => m.me)?.color ?? '';
  useEffect(() => {
    const root = document.documentElement.dataset;
    const set = (key: 'corMae' | 'corPai' | 'corEu', value: string) => (value ? (root[key] = value) : delete root[key]);
    set('corMae', mae);
    set('corPai', pai);
    set('corEu', eu);
    return () => {
      delete root.corMae;
      delete root.corPai;
      delete root.corEu;
    };
  }, [mae, pai, eu]);
}
