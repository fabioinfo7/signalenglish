export type ExerciseType =
  | 'listen-and-choose'
  | 'dictation'
  | 'speed-ladder'
  | 'shadowing'
  | 'fill-the-gap'
  | 'word-order'
  | 'minimal-pairs'
  | 'numbers-spelling'
  | 'variety-listening'
  | 'ab-loop';

export type ExerciseData = {
  id: string;
  type: ExerciseType;
  title_pt: string;
  instruction_pt: string;
  prompt_en: string;
  translation_pt: string;
  answer: string;
  options?: string[];
  words?: string[];
  pair?: { left: string; right: string; left_pt: string; right_pt: string };
  voice_text?: string;
  category?: string;
};

export type ExerciseResult = {
  correct: boolean;
  answer: string;
  score: number;
  expectedAnswer?: string;
  translation?: string;
};

export type ExerciseProps = {
  exercise: ExerciseData;
  onComplete: (result: ExerciseResult) => void;
  onAttempt?: (result: ExerciseResult) => void;
  speechRate?: number;
  voiceName?: string;
  showTranslation?: boolean;
};

export const EXERCISE_TYPE_LABELS: Record<ExerciseType, string> = {
  'listen-and-choose': 'Ouvir e escolher',
  dictation: 'Ditado',
  'speed-ladder': 'Escada de velocidade',
  shadowing: 'Repetição guiada',
  'fill-the-gap': 'Complete a frase',
  'word-order': 'Organize as palavras',
  'minimal-pairs': 'Sons parecidos',
  'numbers-spelling': 'Números e soletração',
  'variety-listening': 'Variação de sotaques',
  'ab-loop': 'Repetição em trecho',
};
