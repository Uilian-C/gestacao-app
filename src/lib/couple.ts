import type { Author } from '../types';

// Cada casal do seu jeito (migração 039): como o bebê chama cada pessoa, a cor
// de cada uma e como o bebê está chegando. Por dentro, 'mae' é o lugar de quem
// gesta e 'pai' o de quem acompanha; o que a tela escreve vem daqui.
// Sem escolha nenhuma, fica tudo como antes: "Mãe", "Pai", rosa e azul.

export type CoupleColor = 'rosa' | 'anil' | 'verde' | 'lilas' | 'laranja' | 'ouro';
export type Journey = 'gestacao' | 'solidaria';

export const COUPLE_COLORS: Array<{ id: CoupleColor; label: string; swatch: string }> = [
  { id: 'rosa', label: 'Rosa', swatch: '#c93d64' },
  { id: 'anil', label: 'Anil', swatch: '#3f51c6' },
  { id: 'verde', label: 'Verde', swatch: '#1f7a6d' },
  { id: 'lilas', label: 'Lilás', swatch: '#7b4bb7' },
  { id: 'laranja', label: 'Laranja', swatch: '#b85c1e' },
  { id: 'ouro', label: 'Ouro', swatch: '#9a7a10' },
];

export const MAX_CALLED = 20;

export interface Identity {
  role: Author;
  called?: string | null;
  color?: CoupleColor | null;
}

let people: Identity[] = [];
let journey: Journey = 'gestacao';

/** O app (casal ou família) avisa quem são as pessoas do espaço aberto. */
export function setCouple(members: Identity[], how: Journey | null | undefined = 'gestacao') {
  people = members;
  journey = how ?? 'gestacao';
}

export const isSolidaria = () => journey === 'solidaria';

const chosen = (role: Author) => people.find(p => p.role === role)?.called?.trim() || null;

/** "Mamãe Bia", ou "Mãe"/"Pai" sem escolha. */
export const calledOf = (role: Author) => chosen(role) ?? (role === 'mae' ? 'Mãe' : 'Pai');

/** No meio da frase: o nome escolhido como foi escrito, ou "mãe"/"pai". */
export const calledLower = (role: Author) => chosen(role) ?? (role === 'mae' ? 'mãe' : 'pai');

/** "Para Mamãe Bia", "Para o pai". */
export const forWhom = (role: Author) => {
  const name = chosen(role);
  return name ? `Para ${name}` : role === 'mae' ? 'Para a mãe' : 'Para o pai';
};

/** Feminino ou masculino (humores): pelo nome escolhido; na dúvida, pelo lugar. */
export function genderOf(role: Author): 'f' | 'm' {
  const name = chosen(role)?.toLowerCase() ?? '';
  if (/^(mam|m[ãa]e|mainha|mami|mommy)/.test(name)) return 'f';
  if (/^(pap|pai|daddy)/.test(name)) return 'm';
  return role === 'mae' ? 'f' : 'm';
}

/** A cor que a pessoa usa hoje (a escolhida ou a de sempre). */
export const colorOf = (p: Identity): CoupleColor => p.color ?? (p.role === 'mae' ? 'rosa' : 'anil');
