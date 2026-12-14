import type { Json } from '@/integrations/supabase/types';

export type LessonLine = { speaker: string; en: string; pt: string };
export type LessonPhrase = { en: string; pt: string };
export type LessonCard = { front: string; back: string };
export type LessonContent = {
  warmup: { instruction_pt: string; cards: LessonCard[] };
  listening: { instruction_pt: string; dialogue: LessonLine[] };
  chunks: { instruction_pt: string; items: LessonPhrase[] };
  shadowing: { instruction_pt: string; items: LessonPhrase[] };
  produce: { question_en: string; question_pt: string; target_en: string; target_pt: string };
  dictation: { instruction_pt: string; sentences: LessonPhrase[] };
  roleplay: { scenario_pt: string; prompt_en: string; prompt_pt: string; target_en: string; target_pt: string };
  closing: { summary_pt: string; xp: number; cards: LessonCard[] };
};

function isRecord(value: Json): value is { [key: string]: Json | undefined } {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function readString(value: Json | undefined): string | null {
  return typeof value === 'string' ? value : null;
}
function readPhrase(value: Json | undefined): LessonPhrase | null {
  if (!value || !isRecord(value)) return null;
  const en = readString(value['en']);
  const pt = readString(value['pt']);
  return en !== null && pt !== null ? { en, pt } : null;
}
function readCard(value: Json | undefined): LessonCard | null {
  if (!value || !isRecord(value)) return null;
  const front = readString(value['front']);
  const back = readString(value['back']);
  return front !== null && back !== null ? { front, back } : null;
}
function phraseItems(items: Json[]): LessonPhrase[] {
  return items.map(item => readPhrase(item)).filter((item): item is LessonPhrase => item !== null);
}

export function parseLessonContent(value: Json): LessonContent | null {
  if (!isRecord(value)) return null;
  const warmup = value['warmup']; const listening = value['listening'];
  const chunks = value['chunks']; const shadowing = value['shadowing'];
  const produce = value['produce']; const dictation = value['dictation'];
  const roleplay = value['roleplay']; const closing = value['closing'];
  if (!warmup || !isRecord(warmup) || !listening || !isRecord(listening) || !chunks || !isRecord(chunks) || !shadowing || !isRecord(shadowing) || !produce || !isRecord(produce) || !dictation || !isRecord(dictation) || !roleplay || !isRecord(roleplay) || !closing || !isRecord(closing)) return null;
  const warmupCards = warmup['cards']; const dialogue = listening['dialogue'];
  const chunkItems = chunks['items']; const shadowItems = shadowing['items'];
  const sentences = dictation['sentences']; const closingCards = closing['cards'];
  if (!Array.isArray(warmupCards) || !Array.isArray(dialogue) || !Array.isArray(chunkItems) || !Array.isArray(shadowItems) || !Array.isArray(sentences) || !Array.isArray(closingCards)) return null;
  const cards = warmupCards.map(item => readCard(item)).filter((item): item is LessonCard => item !== null);
  const closingCardItems = closingCards.map(item => readCard(item)).filter((item): item is LessonCard => item !== null);
  const dialogueItems = dialogue.map(item => {
    if (!item || !isRecord(item)) return null;
    const speaker = readString(item['speaker']); const en = readString(item['en']); const pt = readString(item['pt']);
    return speaker !== null && en !== null && pt !== null ? { speaker, en, pt } : null;
  }).filter((item): item is LessonLine => item !== null);
  const produceQuestionEn = readString(produce['question_en']); const produceQuestionPt = readString(produce['question_pt']);
  const produceTargetEn = readString(produce['target_en']); const produceTargetPt = readString(produce['target_pt']);
  const roleScenario = readString(roleplay['scenario_pt']); const rolePromptEn = readString(roleplay['prompt_en']);
  const rolePromptPt = readString(roleplay['prompt_pt']); const roleTargetEn = readString(roleplay['target_en']);
  const roleTargetPt = readString(roleplay['target_pt']); const summary = readString(closing['summary_pt']);
  const xp = closing['xp']; const warmupInstruction = readString(warmup['instruction_pt']);
  const listeningInstruction = readString(listening['instruction_pt']); const chunksInstruction = readString(chunks['instruction_pt']);
  const shadowInstruction = readString(shadowing['instruction_pt']); const dictationInstruction = readString(dictation['instruction_pt']);
  if (!produceQuestionEn || !produceQuestionPt || !produceTargetEn || !produceTargetPt || !roleScenario || !rolePromptEn || !rolePromptPt || !roleTargetEn || !roleTargetPt || !summary || typeof xp !== 'number' || !warmupInstruction || !listeningInstruction || !chunksInstruction || !shadowInstruction || !dictationInstruction) return null;
  return { warmup:{instruction_pt:warmupInstruction,cards}, listening:{instruction_pt:listeningInstruction,dialogue:dialogueItems}, chunks:{instruction_pt:chunksInstruction,items:phraseItems(chunkItems)}, shadowing:{instruction_pt:shadowInstruction,items:phraseItems(shadowItems)}, produce:{question_en:produceQuestionEn,question_pt:produceQuestionPt,target_en:produceTargetEn,target_pt:produceTargetPt}, dictation:{instruction_pt:dictationInstruction,sentences:phraseItems(sentences)}, roleplay:{scenario_pt:roleScenario,prompt_en:rolePromptEn,prompt_pt:rolePromptPt,target_en:roleTargetEn,target_pt:roleTargetPt}, closing:{summary_pt:summary,xp,cards:closingCardItems} };
}

export function lessonIsPassedOrSkipped(status?: string, score?: number | null): boolean {
  return status === 'skipped' || (status === 'completed' && (score ?? 0) >= 70);
}
