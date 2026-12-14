import { supabase } from '@/integrations/supabase/client';

export type StudySessionSummary = { started_at: string; minutes: number };
export type StreakSnapshot = { current: number; best: number; last_study_date: string | null };
export type StreakUpdate = { current: number; best: number; last_study_date: string };
export type WeeklyDay = { key: string; label: string; minutes: number };

export function getLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
}

export function calculateNextStreak(
  existing: StreakSnapshot | null,
  now = new Date(),
): StreakUpdate {
  const today = getLocalDateKey(now);
  const yesterdayDate = new Date(now);
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = getLocalDateKey(yesterdayDate);
  const previousCurrent = existing?.current ?? 0;
  const current = existing?.last_study_date === today
    ? previousCurrent
    : existing?.last_study_date === yesterday
      ? previousCurrent + 1
      : 1;

  return {
    current,
    best: Math.max(existing?.best ?? 0, current),
    last_study_date: today,
  };
}

export function buildWeeklyProgress(
  sessions: StudySessionSummary[],
  now = new Date(),
): WeeklyDay[] {
  const days: WeeklyDay[] = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date(now);
    date.setDate(date.getDate() - offset);
    const key = getLocalDateKey(date);
    const minutes = sessions
      .filter(session => getLocalDateKey(new Date(session.started_at)) === key)
      .reduce((total, session) => total + Math.max(0, session.minutes), 0);
    days.push({
      key,
      label: new Intl.DateTimeFormat('pt-BR', { weekday: 'short' }).format(date).replace('.', ''),
      minutes,
    });
  }
  return days;
}

export function getLevelProgress(totalXp: number) {
  const safeXp = Math.max(0, Math.floor(Number.isFinite(totalXp) ? totalXp : 0));
  const xpPerLevel = 250;
  const level = Math.floor(safeXp / xpPerLevel) + 1;
  const currentLevelXp = safeXp % xpPerLevel;
  return {
    level,
    currentLevelXp,
    xpForNextLevel: xpPerLevel,
    progressPercent: Math.round(currentLevelXp / xpPerLevel * 100),
  };
}

export async function recordStudyStreak(userId: string, now = new Date()): Promise<StreakUpdate> {
  const { data, error } = await supabase.from('streaks')
    .select('current,best,last_study_date').eq('user_id', userId).maybeSingle();
  if (error) throw new Error('Não foi possível consultar sua sequência de estudos.');

  const next = calculateNextStreak(data, now);
  const { error: saveError } = await supabase.from('streaks')
    .upsert({ user_id: userId, ...next }, { onConflict: 'user_id' });
  if (saveError) throw new Error('Não foi possível atualizar sua sequência de estudos.');
  return next;
}
