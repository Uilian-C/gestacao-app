import { describe, expect, it } from 'vitest';
import { alertKind, isAlertSymptom } from './alerts';
import { symptomToSave } from './symptomCanon';

const URGENT = [
  'Bebê parou de mexer', 'o bebê não está mexendo', 'ele não mexeu hoje', 'bebê mexendo pouco', 'não sinto o bebê', 'não senti ela mexer', 'parou de chutar',
  'desmaiei', 'quase desmaiei', 'dor no peito', 'aperto no peito', 'estou sangrando', 'vi sangue na calcinha', 'bolsa estourou', 'perdendo líquido',
  'vista escurecendo', 'estou com febre', 'pressão alta', 'minha pressão subiu', 'pressão 15 por 10', 'pressão 14,5/9', 'dor de cabeça muito forte',
  'sem febre, mas com sangramento', 'não para de sangrar', 'convulsão', 'contrações de 5 em 5',
];
const EMOTIONAL = ['vontade de morrer', 'quero me machucar', 'não quero mais viver', 'pensando em me matar'];
const CALM = [
  'enjoo', 'sem febre', 'não tive sangramento', 'sem sangramento nem dor', 'sangramento na gengiva', 'sangue no nariz', 'fiz exame de sangue',
  'pressão 11 por 7', 'pressão 120/80', 'morrendo de sono', 'vontade de morrer de rir', 'seios doloridos', 'o bebê mexeu muito', 'contrações de treinamento',
];

describe('sinais de alerta escritos', () => {
  it.each(URGENT)('alerta urgente: %s', phrase => expect(alertKind(phrase, 0)).toBe('urgente'));
  it.each(EMOTIONAL)('pede acolhimento: %s', phrase => expect(alertKind(phrase, 0)).toBe('emocional'));
  it.each(CALM)('não alarma: %s', phrase => expect(alertKind(phrase, 2)).toBeNull());

  it('o alerta continua depois de salvar, mesmo quando o nome do sintoma muda', () => {
    for (const phrase of [...URGENT, ...EMOTIONAL]) {
      const saved = symptomToSave(phrase, '');
      expect(isAlertSymptom(saved.name, 1, saved.notes), phrase).toBe(true);
    }
  });

  it('sintomas comuns só alertam quando fortes', () => {
    expect(isAlertSymptom('Dor de cabeça', 2)).toBe(false);
    expect(isAlertSymptom('Dor de cabeça', 4)).toBe(true);
  });

  it('dor no peito não vira dor nos seios', () => {
    expect(symptomToSave('dor no peito', '').name).toBe('Dor no peito');
  });
});
