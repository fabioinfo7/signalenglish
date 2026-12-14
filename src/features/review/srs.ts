export type ReviewRating = 'again' | 'hard' | 'good' | 'easy';

export type SrsScheduleInput = {
  ease: number;
  interval_days: number;
  repetitions: number;
};

export type SrsSchedule = {
  ease: number;
  interval_days: number;
  repetitions: number;
  last_result: ReviewRating;
  due_at: string;
};

const DAY_MS = 24 * 60 * 60 * 1000;
const MIN_EASE = 1.3;

export function scheduleNextReview(
  card: SrsScheduleInput,
  rating: ReviewRating,
  now = new Date(),
): SrsSchedule {
  const ease = Number.isFinite(card.ease) ? Math.max(MIN_EASE, card.ease) : 2.5;
  const interval = Number.isFinite(card.interval_days) ? Math.max(0, card.interval_days) : 0;
  const repetitions = Number.isFinite(card.repetitions) ? Math.max(0, card.repetitions) : 0;

  if (rating === 'again') {
    const nextEase = Math.max(MIN_EASE, ease - 0.2);
    return {
      ease: Number(nextEase.toFixed(2)),
      interval_days: 0,
      repetitions: 0,
      last_result: rating,
      due_at: new Date(now.getTime() + 10 * 60 * 1000).toISOString(),
    };
  }

  let nextInterval: number;
  let nextEase = ease;

  if (rating === 'hard') {
    nextInterval = repetitions === 0 ? 1 : Math.max(1, Math.ceil(interval * 1.2));
    nextEase = Math.max(MIN_EASE, ease - 0.15);
  } else if (rating === 'good') {
    nextInterval = repetitions === 0 ? 1 : repetitions === 1 ? 6 : Math.max(1, Math.round(interval * ease));
  } else {
    nextInterval = repetitions === 0 ? 4 : repetitions === 1 ? 6 : Math.max(1, Math.round(interval * (ease + 0.15)));
    nextEase = ease + 0.15;
  }

  return {
    ease: Number(nextEase.toFixed(2)),
    interval_days: nextInterval,
    repetitions: repetitions + 1,
    last_result: rating,
    due_at: new Date(now.getTime() + nextInterval * DAY_MS).toISOString(),
  };
}
