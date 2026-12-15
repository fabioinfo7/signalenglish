import { supabase } from '@/integrations/supabase/client';
import type { ExerciseData, ExerciseResult } from './exercise-types';

export type AdaptiveSource = 'ai' | 'cache' | 'local';
export type AdaptiveBatch = { exercises: ExerciseData[]; source: AdaptiveSource };
export type AdaptiveFeedback = {
  headline: string;
  summary: string;
  strengths: string[];
  focus: string[];
  nextStep: string;
  source: 'ai' | 'local';
};

const CACHE_VERSION = 'v1';
const CACHE_PREFIX = 'signalenglish:adaptive:';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
const batchCache = new Map<string, ExerciseData[]>();
let aiCooldownUntil = 0;

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

function cacheKey(lessonId: string | undefined, seeds: ExerciseData[]) {
  const signature = seeds.map(item => item.type + ':' + item.prompt_en + ':' + item.answer).join('|');
  return CACHE_PREFIX + CACHE_VERSION + ':' + (lessonId ?? 'practice') + ':' + signature.slice(0, 500);
}

function readCache(key: string): ExerciseData[] | null {
  const memory = batchCache.get(key);
  if (memory?.length) return memory;
  try {
    const value = sessionStorage.getItem(key);
    if (!value) return null;
    const parsed: unknown = JSON.parse(value);
    if (Array.isArray(parsed)) {
      const valid = parsed.filter(isValidAdaptiveExercise);
      if (valid.length >= 4 && valid.length === parsed.length) {
        batchCache.set(key, valid);
        return valid;
      }
    }
  } catch { /* Storage is optional; local generation remains available. */ }
  return null;
}

function writeCache(key: string, exercises: ExerciseData[]) {
  batchCache.set(key, exercises);
  try { sessionStorage.setItem(key, JSON.stringify(exercises)); } catch { /* Ignore quota/private-mode errors. */ }
}

export function isValidAdaptiveExercise(value: unknown): value is ExerciseData {
  if (!isRecord(value)) return false;
  const item = value;
  const types = ['listen-and-choose','dictation','speed-ladder','shadowing','fill-the-gap','word-order','minimal-pairs','numbers-spelling','variety-listening','ab-loop'];
  if (typeof item['id'] !== 'string' || !item['id'] || typeof item['type'] !== 'string' || !types.includes(item['type']) ||
    typeof item['title_pt'] !== 'string' || !item['title_pt'].trim() ||
    typeof item['instruction_pt'] !== 'string' || !item['instruction_pt'].trim() ||
    typeof item['prompt_en'] !== 'string' || !item['prompt_en'].trim() || item['prompt_en'].length > 500 ||
    typeof item['translation_pt'] !== 'string' || item['translation_pt'].length > 500 ||
    typeof item['answer'] !== 'string' || !item['answer'].trim() || item['answer'].length > 240) return false;

  if (item['type'] === 'listen-and-choose') {
    return Array.isArray(item['options']) && item['options'].length >= 2 && item['options'].length <= 6 &&
      item['options'].every(option => typeof option === 'string' && option.trim().length > 0) &&
      item['options'].includes(item['answer']);
  }
  if (item['type'] === 'word-order') {
    return Array.isArray(item['words']) && item['words'].length >= 2 && item['words'].length <= 20 &&
      item['words'].every(word => typeof word === 'string' && word.trim().length > 0);
  }
  if (item['type'] === 'minimal-pairs') {
    if (!isRecord(item['pair'])) return false;
    const pair = item['pair'];
    return ['left','right','left_pt','right_pt'].every(key => {
      const part = pair[key];
      return typeof part === 'string' && part.trim().length > 0;
    }) &&
      (item['answer'] === pair['left'] || item['answer'] === pair['right']);
  }
  if (item['type'] === 'numbers-spelling') return typeof item['category'] === 'string' && item['category'].trim().length > 0;
  if (item['type'] === 'ab-loop') return item['prompt_en'].length <= 180;
  return true;
}

export function buildLocalAdaptiveBatch(seeds: ExerciseData[]): ExerciseData[] {
  if (!seeds.length) return [];
  const pool = shuffle(seeds);
  const selected = pool.slice(0, Math.min(8, pool.length));
  return selected.map((seed, index) => {
    const exercise: ExerciseData = {
      ...seed,
      id: `adaptive-${Date.now().toString(36)}-${index}`,
      title_pt: seed.title_pt,
      instruction_pt: seed.instruction_pt,
    };
    if (exercise.options?.length) exercise.options = shuffle(exercise.options);
    if (exercise.words?.length) exercise.words = shuffle(exercise.words);
    if (exercise.type === 'listen-and-choose' && exercise.options?.length) {
      exercise.options = shuffle([...new Set([exercise.answer, ...exercise.options])]).slice(0, 4);
    }
    return exercise;
  });
}

async function invokeWithTimeout(body: Record<string, unknown>, timeoutMs = 9000): Promise<unknown> {
  let timeoutId: number | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timeoutId = window.setTimeout(() => reject(new Error('AI request timeout')), timeoutMs);
  });
  const request = supabase.functions.invoke('adaptive-exercises', { body }).then(({ data, error }) => {
    if (error) throw error;
    const result: unknown = data;
    return result;
  });
  try {
    return await Promise.race([request, timeout]);
  } finally {
    if (timeoutId !== undefined) window.clearTimeout(timeoutId);
  }
}

export async function getAdaptiveExerciseBatch(
  seeds: ExerciseData[],
  lessonId?: string,
): Promise<AdaptiveBatch> {
  const key = cacheKey(lessonId, seeds);
  const cached = readCache(key);
  if (cached) return { exercises: cached, source: 'cache' };

  const fallback = buildLocalAdaptiveBatch(seeds);
  if (Date.now() < aiCooldownUntil || !seeds.length) return { exercises: fallback, source: 'local' };

  try {
    const data = await invokeWithTimeout({
      action: 'generate',
      lessonId: lessonId ?? null,
      count: 8,
      seeds: seeds.slice(0, 12).map(({ id, type, title_pt, instruction_pt, prompt_en, translation_pt, answer, options, words, pair, voice_text, category }) =>
        ({ id, type, title_pt, instruction_pt, prompt_en, translation_pt, answer, options, words, pair, voice_text, category })),
    });
    if (!isRecord(data) || !Array.isArray(data['exercises'])) throw new Error('AI returned an invalid exercise batch');
    const exercises = data['exercises'].filter(isValidAdaptiveExercise).slice(0, 8);
    if (exercises.length < 4) throw new Error('AI returned an incomplete exercise batch');
    writeCache(key, exercises);
    return { exercises, source: 'ai' };
  } catch {
    // A 402/429 or temporary gateway failure should not interrupt the lesson.
    aiCooldownUntil = Date.now() + 5 * 60 * 1000;
    return { exercises: fallback, source: 'local' };
  }
}

function localFeedback(results: ExerciseResult[]): AdaptiveFeedback {
  const total = results.length;
  const correct = results.filter(item => item.correct).length;
  const accuracy = total ? Math.round(correct / total * 100) : 0;
  const mistakes = results.filter(item => !item.correct);
  const average = total ? Math.round(results.reduce((sum, item) => sum + item.score, 0) / total) : 0;
  const repeated = mistakes.length >= 3;
  return {
    headline: accuracy >= 80 ? 'Você está consolidando bem o conteúdo!' : 'Vamos fortalecer alguns pontos, passo a passo.',
    summary: `Você acertou ${correct} de ${total} atividades, com ${accuracy}% de acerto e média de ${average} pontos. ${repeated ? 'Os erros mostram um padrão que vale revisar antes de avançar.' : 'Continue praticando para ganhar segurança.'}`,
    strengths: accuracy >= 70 ? ['Boa compreensão geral das atividades desta sessão.'] : ['Você concluiu a sessão e identificou pontos que precisam de treino.'],
    focus: mistakes.slice(0, 3).map(item => item.expectedAnswer ? `Revise: ${item.expectedAnswer}` : 'Tente novamente a atividade em que teve dificuldade.'),
    nextStep: repeated ? 'Refaça os exemplos com calma e diga a frase em voz alta antes de responder.' : 'Faça mais uma rodada curta, variando as frases e a velocidade.',
    source: 'local',
  };
}

export async function getAdaptiveSessionFeedback(results: ExerciseResult[]): Promise<AdaptiveFeedback> {
  const fallback = localFeedback(results);
  const mistakes = results.filter(item => !item.correct);
  if (!mistakes.length || Date.now() < aiCooldownUntil) return fallback;
  try {
    const data = await invokeWithTimeout({
      action: 'feedback',
      results: results.slice(0, 12).map(({ correct, score, answer, expectedAnswer, translation }) =>
        ({ correct, score, answer: answer.slice(0, 160), expectedAnswer: expectedAnswer?.slice(0, 160), translation: translation?.slice(0, 160) })),
    }, 7000);
    if (!isRecord(data) || typeof data['summary'] !== 'string' || typeof data['nextStep'] !== 'string') throw new Error('Invalid feedback');
    return {
      headline: typeof data['headline'] === 'string' ? data['headline'] : fallback.headline,
      summary: data['summary'].slice(0, 500),
      strengths: Array.isArray(data['strengths']) ? data['strengths'].filter((x): x is string => typeof x === 'string').slice(0, 3) : fallback.strengths,
      focus: Array.isArray(data['focus']) ? data['focus'].filter((x): x is string => typeof x === 'string').slice(0, 3) : fallback.focus,
      nextStep: data['nextStep'].slice(0, 300),
      source: 'ai',
    };
  } catch {
    aiCooldownUntil = Date.now() + 5 * 60 * 1000;
    return fallback;
  }
}
