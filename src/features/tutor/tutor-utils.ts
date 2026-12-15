export const TUTOR_SCENARIOS = [
  { id: 'daily', label: 'Conversa do dia a dia' },
  { id: 'offshore', label: 'Trabalho offshore' },
  { id: 'it-support', label: 'Suporte de TI' },
  { id: 'grammar', label: 'Gramática na prática' },
] as const;

export type TutorScenario = typeof TUTOR_SCENARIOS[number]['id'];

export type TutorCorrection = {
  original: string;
  corrected: string;
  explanation_pt: string;
  translation_pt?: string | undefined;
};

export type TutorReply = {
  reply: string;
  correction: TutorCorrection | null;
  next_question: string | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readCorrection(value: unknown): TutorCorrection | null {
  if (!isRecord(value) ||
    typeof value['original'] !== 'string' ||
    typeof value['corrected'] !== 'string' ||
    typeof value['explanation_pt'] !== 'string') return null;
  return {
    original: value['original'].slice(0, 240),
    corrected: value['corrected'].slice(0, 240),
    explanation_pt: value['explanation_pt'].slice(0, 500),
    translation_pt: typeof value['translation_pt'] === 'string' ? value['translation_pt'].slice(0, 240) : undefined,
  };
}

export function parseTutorReply(value: unknown): TutorReply | null {
  if (!isRecord(value) || typeof value['reply'] !== 'string' || !value['reply'].trim() || value['reply'].length > 1600) {
    return null;
  }
  return {
    reply: value['reply'].trim(),
    correction: readCorrection(value['correction']),
    next_question: typeof value['next_question'] === 'string' ? value['next_question'].slice(0, 400) : null,
  };
}

export function isTutorScenario(value: string): value is TutorScenario {
  return TUTOR_SCENARIOS.some(scenario => scenario.id === value);
}
