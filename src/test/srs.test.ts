import { describe, expect, it } from 'vitest';
import { scheduleNextReview } from '@/features/review/srs';

const now = new Date('2026-12-14T12:00:00.000Z');
const freshCard = { ease: 2.5, interval_days: 0, repetitions: 0 };

describe('algoritmo de revisão espaçada', () => {
  it('agenda novamente em dez minutos quando o aluno não lembra', () => {
    const next = scheduleNextReview(freshCard, 'again', now);
    expect(next.repetitions).toBe(0);
    expect(next.interval_days).toBe(0);
    expect(next.ease).toBe(2.3);
    expect(next.due_at).toBe('2026-12-14T12:10:00.000Z');
  });

  it('usa intervalos iniciais diferentes para difícil, bom e fácil', () => {
    expect(scheduleNextReview(freshCard, 'hard', now).interval_days).toBe(1);
    expect(scheduleNextReview(freshCard, 'good', now).interval_days).toBe(1);
    expect(scheduleNextReview(freshCard, 'easy', now).interval_days).toBe(4);
  });

  it('aumenta o intervalo conforme a memória é consolidada', () => {
    const second = scheduleNextReview({ ...freshCard, repetitions: 1, interval_days: 1 }, 'good', now);
    expect(second.interval_days).toBe(6);
    const third = scheduleNextReview({ ...second, repetitions: 2 }, 'good', now);
    expect(third.interval_days).toBe(15);
    expect(third.repetitions).toBe(3);
  });

  it('reduz a facilidade sem deixar o fator abaixo de 1.3', () => {
    const next = scheduleNextReview({ ease: 1.3, interval_days: 8, repetitions: 3 }, 'again', now);
    expect(next.ease).toBe(1.3);
  });

  it('mantém datas em ISO e agenda o cartão no futuro', () => {
    for (const rating of ['hard', 'good', 'easy'] as const) {
      const next = scheduleNextReview(freshCard, rating, now);
      expect(Number.isNaN(Date.parse(next.due_at))).toBe(false);
      expect(Date.parse(next.due_at)).toBeGreaterThan(now.getTime());
    }
  });
});
