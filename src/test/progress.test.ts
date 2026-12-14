import { describe, expect, it } from 'vitest';
import {
  buildWeeklyProgress,
  calculateNextStreak,
  getLevelProgress,
  getLocalDateKey,
} from '@/features/progress/progress';

const today = new Date(2026, 11, 14, 12, 0, 0);

describe('progresso e gamificação', () => {
  it('usa a data local para identificar o dia de estudo', () => {
    expect(getLocalDateKey(today)).toBe('2026-12-14');
  });

  it('mantém a sequência quando já estudou hoje', () => {
    expect(calculateNextStreak({ current: 4, best: 8, last_study_date: '2026-12-14' }, today))
      .toEqual({ current: 4, best: 8, last_study_date: '2026-12-14' });
  });

  it('continua a sequência quando o último estudo foi ontem', () => {
    expect(calculateNextStreak({ current: 4, best: 4, last_study_date: '2026-12-13' }, today))
      .toEqual({ current: 5, best: 5, last_study_date: '2026-12-14' });
  });

  it('reinicia a sequência depois de um dia sem estudar', () => {
    expect(calculateNextStreak({ current: 9, best: 9, last_study_date: '2026-12-11' }, today))
      .toEqual({ current: 1, best: 9, last_study_date: '2026-12-14' });
  });

  it('calcula XP por nível sem perder o excedente', () => {
    expect(getLevelProgress(600)).toEqual({
      level: 3, currentLevelXp: 100, xpForNextLevel: 250, progressPercent: 40,
    });
  });

  it('agrega os minutos por dia nos últimos sete dias', () => {
    const sessions = [
      { started_at: new Date(2026, 11, 14, 9).toISOString(), minutes: 12 },
      { started_at: new Date(2026, 11, 14, 18).toISOString(), minutes: 8 },
      { started_at: new Date(2026, 11, 13, 10).toISOString(), minutes: 15 },
    ];
    const week = buildWeeklyProgress(sessions, today);
    expect(week).toHaveLength(7);
    expect(week[5]?.minutes).toBe(15);
    expect(week[6]?.minutes).toBe(20);
  });
});
