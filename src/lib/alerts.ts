// Sinais de alerta a partir do que foi escrito. Uma lista de frases nunca pega
// tudo: ela existe para não deixar passar o óbvio, e não substitui a equipe de
// saúde. A lista precisa de revisão de um profissional a cada mudança.
import { normalizeSymptomName } from './symptomCanon';

export type AlertKind = 'urgente' | 'emocional';

// Pensamentos de morte ou de se machucar: o caminho é acolhimento (CVV 188 e 192).
const EMOTIONAL = [
  /(vontade de|quero|queria|pensando em|pensei em) morrer(?! de )/,
  /\bme matar\b/,
  /\bsuicid/,
  /(vontade de|quero|queria|pensando em|pensei em) me (machucar|ferir|cortar)/,
  /nao (quero|aguento) mais viver/,
  /tirar (a )?minha (propria )?vida/,
  /vontade de sumir/,
];

// O bebê parou ou diminuiu: as próprias frases já trazem o "não".
const MOVEMENT = [
  /(parou|parado|parada) de (se )?(mexer|chutar)/,
  /\bnao (esta |ta )?(se )?(mexe\b|mexeu|mexendo|chuta\b|chutou|chutando)/,
  /\bsem (se )?(mexer|chutar)\b/,
  /\b(mexendo|mexe|mexeu|chutando|chuta|chutou) (bem |muito )?(menos|pouco|quase nada)/,
  /\bnao (estou sentindo|sinto|senti) (mais )?(o |a )?(bebe|nenem|movimento|chute|(ele|ela) (mexer|mexendo|chutar))/,
  /movimentos? diminu/,
  /menos movimentos?/,
];

const URGENT = [
  /\bsangr/,
  /\bsangue\b/,
  /(perda|perdendo|vazamento|vazando|saindo|escorrendo) (de )?(liquido|agua)/,
  /bolsa (ja )?(rompeu|estourou)/,
  /(rompeu|estourou) a bolsa/,
  /(visao|vista) (ficou |esta |ta )?(turva|embacada|borrada|escurec)/,
  /vista escurec/,
  /enxergando (tudo )?(embacado|turvo)/,
  /pontos brilhantes/,
  /vendo (luzinhas|estrelinhas|pontinhos)/,
  /\bfebre\b|\bfebril\b/,
  /convuls/,
  /desmai/,
  /perdi os sentidos/,
  /(dor|aperto) (forte |muito forte )?no peito/,
  /contracoes (regulares|ritmadas)/,
  /contracoes de \d+ em \d+/,
  /dor (abdominal|na barriga|de barriga) (muito )?forte/,
  /dor (muito )?forte na barriga/,
  /dor de cabeca (muito )?forte/,
  /falta de ar (muito )?forte/,
  /pressao (esta |ta |ficou )?(muito )?(alta|elevada)/,
  /pressao subiu/,
];

// Comuns na gestação, mas que pedem avaliação quando fortes (intensidade 4 ou 5).
const WHEN_STRONG = [/dor de cabeca/, /inchac|inchad|inchou/, /dor abdominal/, /dor (na|de) barriga/, /colica/, /falta de ar/];

// Sangramentos comuns e benignos (nariz, gengiva) e o "sangue" de exame.
const BENIGN_BLEEDING = /nariz|nasal|gengiva/;
const BLOOD_TEST = /(exame|coleta|tipo|teste|doar|doacao) (de |do )?sangue/g;

// "sem febre", "não tive sangramento": a negação precisa estar colada no sinal.
const NEGATED = /(^| )(sem|nenhum|nenhuma|nada de|nao( (tive|tenho|teve|tem|houve|ha|estou|to|esta|ta|senti|sinto))?( com)?)( (nenhum|nenhuma|mais|sinal de))? $/;

function present(clause: string, pattern: RegExp): boolean {
  const match = pattern.exec(clause);
  return match !== null && !NEGATED.test(clause.slice(0, match.index));
}

/** "pressão 16 por 10" ou "pressão 150/95" em 140/90 ou mais. */
function highPressureWritten(clause: string): boolean {
  const match = /pressao\D{0,12}?(\d{2,3}) ?(?:por|x| ) ?(\d{1,3})\b/.exec(clause);
  if (!match) return false;
  const scale = (value: number, limit: number) => (value < limit ? value * 10 : value);
  return scale(Number(match[1]), 30) >= 140 || scale(Number(match[2]), 20) >= 90;
}

/** As partes da frase, para uma negação não atravessar vírgula ou "mas". */
const clausesOf = (text: string) =>
  text
    .replace(/(\d),(\d)/g, '$1$2')
    .split(/[.!?;,\n·"]|\bmas\b|\bporém\b/i)
    .map(normalizeSymptomName)
    .filter(Boolean);

export function alertKind(name: string, intensity: number, notes?: string | null): AlertKind | null {
  const clauses = [...clausesOf(name), ...clausesOf(notes ?? '')];
  if (clauses.some(c => EMOTIONAL.some(p => p.test(c)))) return 'emocional';
  const urgent = clauses.some(clause => {
    if (MOVEMENT.some(p => p.test(clause))) return true;
    if (highPressureWritten(clause)) return true;
    const c = clause.replace(BLOOD_TEST, ' ');
    const bleedingIsBenign = BENIGN_BLEEDING.test(c);
    if (URGENT.some(p => !(bleedingIsBenign && /sangr|sangue/.test(p.source)) && present(c, p))) return true;
    return intensity >= 4 && WHEN_STRONG.some(p => present(c, p));
  });
  return urgent ? 'urgente' : null;
}

export function isAlertSymptom(name: string, intensity: number, notes?: string | null): boolean {
  return alertKind(name, intensity, notes) !== null;
}
