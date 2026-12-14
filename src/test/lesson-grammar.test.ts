import { describe, expect, it } from 'vitest';
import { getLessonGrammar } from '@/features/lessons/lesson-grammar';

const lessonTitles = [
  "Hello, I'm...",
  'Numbers and phone numbers',
  'I need help',
  'At the hotel and airport',
  'My role on board',
  'My daily routine',
  'Computer and hardware',
  'Network and connection',
  'Login and slow system',
  'Open a support ticket',
  'Ticket status and handover',
  'Basic troubleshooting steps',
  'Guide a user step by step',
  'Call remote support',
  'Spell names and technical details',
];

describe('conteúdo de gramática das aulas', () => {
  it('oferece uma aula gramatical específica para cada lição A1', () => {
    for (const title of lessonTitles) {
      const grammar = getLessonGrammar(title);
      expect(grammar.title).not.toBe('Como montar uma frase em inglês');
      expect(grammar.explanation.length).toBeGreaterThan(80);
      expect(grammar.examples.length).toBeGreaterThanOrEqual(3);
      expect(grammar.questions).toHaveLength(3);
    }
  });

  it('mantém alternativas e respostas válidas em todos os exercícios', () => {
    for (const title of lessonTitles) {
      const grammar = getLessonGrammar(title);
      for (const question of grammar.questions) {
        expect(question.options.length).toBeGreaterThanOrEqual(3);
        expect(question.correctIndex).toBeGreaterThanOrEqual(0);
        expect(question.correctIndex).toBeLessThan(question.options.length);
        expect(question.explanation.length).toBeGreaterThan(10);
      }
    }
  });

  it('usa uma explicação geral quando recebe uma aula desconhecida', () => {
    expect(getLessonGrammar('Unknown lesson').title).toBe('Como montar uma frase em inglês');
  });
});
