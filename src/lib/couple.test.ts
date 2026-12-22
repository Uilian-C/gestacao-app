import { afterEach, describe, expect, it } from 'vitest';
import { calledLower, calledOf, colorOf, forWhom, genderOf, setCouple } from './couple';
import { moodLabel } from './moods';

afterEach(() => setCouple([]));

describe('cada casal do seu jeito', () => {
  it('sem escolha, fica como sempre', () => {
    expect([calledOf('mae'), calledLower('pai'), forWhom('pai')]).toEqual(['Mãe', 'pai', 'Para o pai']);
    expect([colorOf({ role: 'mae' }), colorOf({ role: 'pai' })]).toEqual(['rosa', 'anil']);
  });

  it('usa o nome escolhido, seja qual for o lugar', () => {
    setCouple([{ role: 'mae', called: 'Papai' }, { role: 'pai', called: 'Mamãe Bia' }]);
    expect(calledOf('mae')).toBe('Papai');
    expect(forWhom('pai')).toBe('Para Mamãe Bia');
  });

  it('o gênero dos humores segue o nome; na dúvida, o lugar', () => {
    setCouple([{ role: 'mae', called: 'Papi' }, { role: 'pai', called: 'Mainha' }]);
    expect([moodLabel('cansada', 'mae'), moodLabel('cansada', 'pai')]).toEqual(['Cansado', 'Cansada']);
    setCouple([{ role: 'pai', called: 'Dinda' }]);
    expect(genderOf('pai')).toBe('m');
  });
});
