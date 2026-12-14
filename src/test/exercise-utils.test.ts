import { describe, expect, it } from 'vitest';
import { compareExerciseAnswer, createGap, normalizeExerciseAnswer, scrambleWords } from '@/features/exercises/exercise-utils';

describe('exercise answer helpers', () => {
  it('normalizes punctuation and case', () => {
    expect(normalizeExerciseAnswer('Can you repeat, PLEASE?')).toBe('can you repeat please');
  });
  it('compares a typed dictation with punctuation differences', () => {
    expect(compareExerciseAnswer("I need help, please.", "i need help please")).toBe(true);
  });
  it('does not treat a different word as correct', () => {
    expect(compareExerciseAnswer('ship', 'sheep')).toBe(false);
  });
  it('creates a missing-word prompt and keeps the expected word', () => {
    expect(createGap('I need help, please.')).toEqual({ prompt: 'I _____ help, please.', answer: 'need' });
  });
  it('scrambles words without losing any token', () => {
    const words = scrambleWords('I work offshore.');
    expect([...words].toSorted()).toEqual(['I', 'offshore.', 'work'].toSorted());
  });
});
