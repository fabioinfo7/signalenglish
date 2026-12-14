import { describe, expect, it } from 'vitest';
import { normalizeSpeech, scorePronunciation } from '@/hooks/use-pronunciation-score';

describe('Avaliação de pronúncia', () => {
  it('normaliza pontuação, maiúsculas e contrações comuns', () => {
    expect(normalizeSpeech("I don't understand!")).toEqual(['i','do','not','understand']);
  });
  it('dá nota máxima quando a transcrição corresponde à frase', () => {
    const result=scorePronunciation('I work offshore.','I work offshore.',0.95);
    expect(result.score).toBe(100);
    expect(result.words.every(word=>word.status==='correct')).toBe(true);
  });
  it('identifica palavras faltando, extras e parecidas', () => {
    const result=scorePronunciation('Can you help me?','Can help me please now?',0.8);
    expect(result.words.some(word=>word.status==='missing'||word.status==='wrong')).toBe(true);
    expect(result.words.some(word=>word.status==='extra')).toBe(true);
  });
  it('retorna feedback em português quando não há fala reconhecida', () => {
    expect(scorePronunciation('Hello there','',0).feedback).toContain('Não consegui identificar sua fala com clareza');
  });
});
