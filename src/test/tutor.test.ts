import { describe, expect, it } from 'vitest';
import { isTutorScenario, parseTutorReply } from '@/features/tutor/tutor-utils';

describe('professor de IA', () => {
  it('valida os cenários disponíveis', () => {
    expect(isTutorScenario('daily')).toBe(true);
    expect(isTutorScenario('offshore')).toBe(true);
    expect(isTutorScenario('unknown')).toBe(false);
  });

  it('lê resposta e correção estruturada', () => {
    const result = parseTutorReply({
      reply: 'Muito bem! Vamos praticar.',
      correction: {
        original: 'I work in ship.',
        corrected: 'I work on a ship.',
        explanation_pt: 'Use on para indicar que você trabalha a bordo.',
        translation_pt: 'Eu trabalho em um navio.',
      },
      next_question: 'Where do you work?',
    });
    expect(result?.correction?.corrected).toBe('I work on a ship.');
    expect(result?.next_question).toBe('Where do you work?');
  });

  it('aceita resposta sem correção e rejeita payload inválido', () => {
    expect(parseTutorReply({ reply: 'Vamos começar.' })?.correction).toBeNull();
    expect(parseTutorReply({ reply: '' })).toBeNull();
    expect(parseTutorReply({ reply: 'x'.repeat(1601) })).toBeNull();
    expect(parseTutorReply(null)).toBeNull();
  });
});
