export interface CommonSymptom {
  name: string;
  category: 'Físico' | 'Digestivo' | 'Emocional' | 'Sono';
}

// Sintomas frequentes por trimestre. Servem de atalho no registro; os nomes
// são os mesmos de lib/symptomCanon.ts, que junta as variações de cada um.
export const COMMON_SYMPTOMS: Record<1 | 2 | 3, CommonSymptom[]> = {
  1: [
    { name: 'Enjoo', category: 'Digestivo' },
    { name: 'Vômito', category: 'Digestivo' },
    { name: 'Cansaço', category: 'Físico' },
    { name: 'Sonolência', category: 'Sono' },
    { name: 'Seios doloridos', category: 'Físico' },
    { name: 'Tontura', category: 'Físico' },
    { name: 'Oscilação de humor', category: 'Emocional' },
    { name: 'Azia', category: 'Digestivo' },
  ],
  2: [
    { name: 'Azia', category: 'Digestivo' },
    { name: 'Dor lombar', category: 'Físico' },
    { name: 'Câimbras', category: 'Físico' },
    { name: 'Intestino preso', category: 'Digestivo' },
    { name: 'Congestão nasal', category: 'Físico' },
    { name: 'Ansiedade', category: 'Emocional' },
    { name: 'Insônia', category: 'Sono' },
    { name: 'Dor de cabeça', category: 'Físico' },
  ],
  3: [
    { name: 'Azia', category: 'Digestivo' },
    { name: 'Dor lombar', category: 'Físico' },
    { name: 'Inchaço', category: 'Físico' },
    { name: 'Falta de ar', category: 'Físico' },
    { name: 'Insônia', category: 'Sono' },
    { name: 'Contrações de treinamento', category: 'Físico' },
    { name: 'Dor pélvica', category: 'Físico' },
    { name: 'Ansiedade', category: 'Emocional' },
  ],
};

export const SYMPTOM_CATEGORIES = ['Físico', 'Digestivo', 'Emocional', 'Sono'] as const;

export const ALERT_SIGNS = [
  'Sangramento vaginal',
  'Perda de líquido pela vagina',
  'Dor de cabeça forte, visão turva ou pontos brilhantes',
  'Inchaço súbito no rosto, mãos ou pés',
  'Febre',
  'Bebê mexendo menos que o normal',
  'Contrações regulares antes de 37 semanas',
  'Dor forte na barriga',
  'Pressão em 14 por 9 ou mais',
  'Dor no peito ou falta de ar forte',
  'Desmaio ou convulsão',
  'Tristeza intensa ou pensamento de se machucar (CVV, ligue 188)',
];
