import { describe, expect, it } from 'vitest';
import { buildLocalAdaptiveBatch, isValidAdaptiveExercise } from '@/features/exercises/adaptive-exercises';
import type { ExerciseData } from '@/features/exercises/exercise-types';

const seeds: ExerciseData[] = [
  { id: 'listen', type: 'listen-and-choose', title_pt: 'Ouça', instruction_pt: 'Escolha', prompt_en: 'Can you help me?', translation_pt: 'Pode me ajudar?', answer: 'Pode me ajudar?', options: ['Pode me ajudar?', 'Onde fica?', 'Bom dia', 'Até logo'] },
  { id: 'dictation', type: 'dictation', title_pt: 'Ditado', instruction_pt: 'Digite', prompt_en: 'I need help.', translation_pt: 'Preciso de ajuda.', answer: 'I need help.' },
  { id: 'order', type: 'word-order', title_pt: 'Ordem', instruction_pt: 'Organize', prompt_en: 'I work here.', translation_pt: 'Trabalho aqui.', answer: 'I work here.', words: ['here.', 'I', 'work'] },
  { id: 'gap', type: 'fill-the-gap', title_pt: 'Complete', instruction_pt: 'Preencha', prompt_en: 'I _____ help.', translation_pt: 'Preciso de ajuda.', answer: 'need' },
  { id: 'shadow', type: 'shadowing', title_pt: 'Fale', instruction_pt: 'Repita', prompt_en: 'Good morning.', translation_pt: 'Bom dia.', answer: 'Good morning.' },
];

describe('geração adaptativa local', () => {
  it('gera um lote com IDs novos e sem alterar as sementes', () => {
    const original = JSON.stringify(seeds);
    const batch = buildLocalAdaptiveBatch(seeds);
    expect(batch.length).toBe(5);
    expect(new Set(batch.map(item => item.id)).size).toBe(batch.length);
    expect(batch.every(item => item.id.startsWith('adaptive-'))).toBe(true);
    expect(JSON.stringify(seeds)).toBe(original);
  });

  it('mantém tipos e respostas verificáveis localmente', () => {
    const batch = buildLocalAdaptiveBatch(seeds);
    expect(batch.every(item => item.answer.length > 0)).toBe(true);
    expect(batch.every(isValidAdaptiveExercise)).toBe(true);
    expect(batch.every(item => seeds.some(seed => seed.type === item.type))).toBe(true);
    const listening = batch.find(item => item.type === 'listen-and-choose');
    expect(listening?.options).toContain(listening?.answer);
  });
});


describe('validação de exercícios adaptativos', () => {
  it('rejeita exercícios que não trazem os dados exigidos pelo componente', () => {
    expect(isValidAdaptiveExercise(seeds[0])).toBe(true);
    expect(isValidAdaptiveExercise({ ...seeds[0]!, options: undefined })).toBe(false);
    expect(isValidAdaptiveExercise({ ...seeds[2], words: undefined })).toBe(false);
    expect(isValidAdaptiveExercise({
      ...seeds[0], id: 'pair', type: 'minimal-pairs', answer: 'sheep',
      pair: { left: 'ship', right: 'sheep', left_pt: 'navio', right_pt: 'ovelha' },
    })).toBe(true);
    expect(isValidAdaptiveExercise({
      ...seeds[0], id: 'pair-invalid', type: 'minimal-pairs', answer: 'boat',
      pair: { left: 'ship', right: 'sheep', left_pt: 'navio', right_pt: 'ovelha' },
    })).toBe(false);
  });

  it('aceita desafio de números apenas com categoria definida', () => {
    expect(isValidAdaptiveExercise({
      ...seeds[1]!, id: 'number', type: 'numbers-spelling', category: 'number',
    })).toBe(true);
    expect(isValidAdaptiveExercise({
      ...seeds[1]!, id: 'number-invalid', type: 'numbers-spelling',
    })).toBe(false);
  });
});
