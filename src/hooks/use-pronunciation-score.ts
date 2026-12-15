import { useMemo } from 'react';

export type WordStatus = 'correct' | 'similar' | 'wrong' | 'missing' | 'extra';
export type WordResult = { expected: string; heard: string; status: WordStatus; tip: string };
export type PronunciationResult = {
  score: number;
  words: WordResult[];
  feedback: string;
  strengths: string[];
  improvements: string[];
  nextStep: string;
  normalizedTarget: string;
  normalizedRecognized: string;
};

const contractions: Record<string, string> = {
  "i'm": 'i am', "you're": 'you are', "we're": 'we are', "they're": 'they are',
  "it's": 'it is', "don't": 'do not', "doesn't": 'does not', "can't": 'cannot',
  "won't": 'will not', "i've": 'i have', "i'll": 'i will', "that's": 'that is',
  "there's": 'there is',
};

export function normalizeSpeech(value: string) {
  return value.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9'\s]/g, ' ')
    .split(/\s+/).filter(Boolean).flatMap(word => (contractions[word] ?? word).split(' '));
}

function distance(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0] ?? 0;
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const old = row[j] ?? 0;
      row[j] = Math.min((row[j] ?? 0) + 1, (row[j - 1] ?? 0) + 1,
        previous + ((a[i - 1] ?? '') === (b[j - 1] ?? '') ? 0 : 1));
      previous = old;
    }
  }
  return row[b.length] ?? b.length;
}

function tipFor(word: string, heard: string) {
  const rules: [RegExp, string][] = [
    [/^th/i, 'No “th”, encoste levemente a ponta da língua entre os dentes e deixe o ar passar. Não substitua automaticamente por “t” ou “d”.'],
    [/ed$/i, 'Observe o final “-ed”. Ele pode soar como /t/, /d/ ou /ɪd/; não acrescente um “i” por hábito.'],
    [/^h/i, 'Comece com um sopro leve de ar no “h”. Evite iniciar com o som forte do “r” do português.'],
    [/^s[bcdfghjklmnpqrstvwxz]/i, 'No início com “s” + consoante, evite inserir uma vogal antes. Comece diretamente pelo “s”.'],
    [/[iy]/i, 'Escute a vogal com atenção: compare a posição da boca e a duração do som com o áudio-modelo.'],
    [/r/i, 'No “r” do inglês, mantenha a língua sem vibrar; compare com o modelo antes de repetir.'],
  ];
  const match = rules.find(([pattern]) => pattern.test(word));
  if (match) return match[1];
  if (heard && heard.endsWith('i') && !word.endsWith('i')) return 'Confira o final da palavra e evite acrescentar um “i” depois da última consoante.';
  return 'Divida a palavra em partes, ouça o modelo e repita primeiro devagar; depois tente no ritmo normal.';
}

export function scorePronunciation(target: string, recognized: string, confidence = 0): PronunciationResult {
  const expected = normalizeSpeech(target);
  const heard = normalizeSpeech(recognized);
  const n = expected.length;
  const m = heard.length;
  const w = m + 1;
  const dp: number[] = Array<number>((n + 1) * w).fill(0);
  const back: string[] = Array<string>((n + 1) * w).fill('');
  const at = (i: number, j: number) => dp[i * w + j] ?? 0;
  const stepAt = (i: number, j: number) => back[i * w + j] ?? '';
  for (let i = 0; i <= n; i++) { dp[i * w] = i; if (i) back[i * w] = 'missing'; }
  for (let j = 0; j <= m; j++) { dp[j] = j; if (j) back[j] = 'extra'; }
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
    const cost = distance(expected[i - 1] ?? '', heard[j - 1] ?? '') === 0 ? 0 : 1;
    const choices = [
      { v: at(i - 1, j - 1) + cost, k: 'match' },
      { v: at(i - 1, j) + 1, k: 'missing' },
      { v: at(i, j - 1) + 1, k: 'extra' },
    ].toSorted((a, b) => a.v - b.v);
    dp[i * w + j] = choices[0]?.v ?? 0;
    back[i * w + j] = choices[0]?.k ?? 'match';
  }

  const aligned: WordResult[] = [];
  let i = n;
  let j = m;
  while (i || j) {
    const step = stepAt(i, j);
    if (step === 'match') {
      const expectedWord = expected[i - 1] ?? '';
      const heardWord = heard[j - 1] ?? '';
      const d = distance(expectedWord, heardWord);
      const status: WordStatus = d === 0 ? 'correct'
        : d <= Math.min(2, Math.max(1, Math.floor(expectedWord.length / 3))) ? 'similar' : 'wrong';
      aligned.unshift({ expected: expectedWord, heard: heardWord, status, tip: status === 'correct' ? '' : tipFor(expectedWord, heardWord) });
      i--; j--;
    } else if (step === 'missing') {
      const expectedWord = expected[i - 1] ?? '';
      aligned.unshift({ expected: expectedWord, heard: '', status: 'missing', tip: tipFor(expectedWord, '') });
      i--;
    } else {
      aligned.unshift({ expected: '', heard: heard[j - 1] ?? '', status: 'extra', tip: 'Essa palavra não aparece na frase-modelo. Tente repetir a frase sem acrescentar esse trecho.' });
      j--;
    }
  }

  const correct = aligned.filter(word => word.status === 'correct').length;
  const similar = aligned.filter(word => word.status === 'similar');
  const wrong = aligned.filter(word => word.status === 'wrong');
  const missing = aligned.filter(word => word.status === 'missing');
  const extra = aligned.filter(word => word.status === 'extra');
  const weighted = aligned.reduce((sum, word) => sum + (word.status === 'correct' ? 1 : word.status === 'similar' ? 0.55 : 0), 0);
  const base = n ? weighted / n * 100 : 0;
  const confidenceFactor = confidence > 0 ? Math.min(1, Math.max(0.75, confidence + 0.25)) : 1;
  const score = Math.round(Math.max(0, Math.min(100, base * confidenceFactor)));

  const strengths: string[] = [];
  if (correct) strengths.push(`Você acertou ${correct} palavra(s) e manteve esses trechos próximos da frase esperada.`);
  if (!missing.length) strengths.push('Você não deixou palavras da frase-modelo de fora.');
  if (!extra.length) strengths.push('Você não acrescentou palavras que mudassem a sequência reconhecida.');
  if (similar.length) strengths.push(`${similar.length} palavra(s) ficaram próximas do esperado; vale ajustar esses detalhes.`);

  const improvements: string[] = [];
  if (wrong.length) improvements.push(`Reveja ${wrong.map(w => `“${w.expected}” (o sistema ouviu “${w.heard}”)`).join(', ')}. ${wrong[0]?.tip ?? ''}`);
  if (missing.length) improvements.push(`Faltaram ${missing.map(w => `“${w.expected}”`).join(', ')}. Faça uma pausa curta e confira se pronunciou cada palavra.`);
  if (extra.length) improvements.push(`Apareceram palavras extras: ${extra.map(w => `“${w.heard}”`).join(', ')}. Tente manter a frase mais próxima do áudio.`);
  if (similar.length) improvements.push(`Dê atenção especial a ${similar.map(w => `“${w.expected}”`).join(', ')}. ${similar[0]?.tip ?? ''}`);

  let feedback = 'Vamos olhar sua tentativa com calma.';
  if (!recognized.trim()) feedback = 'Não consegui identificar sua fala com clareza. Aproxime-se do microfone, reduza o ruído ao redor e tente novamente.';
  else if (score >= 90) feedback = 'Ótimo trabalho! A transcrição ficou muito próxima da frase esperada. Agora tente repetir mantendo o mesmo ritmo, sem acelerar no final.';
  else if (score >= 70) feedback = 'Você já está no caminho certo. A maior parte da frase foi reconhecida, mas alguns pontos ainda merecem treino direcionado.';
  else if (score >= 40) feedback = 'Dá para melhorar, e temos pistas concretas para isso. Vamos treinar em partes menores em vez de repetir a frase inteira várias vezes.';
  else feedback = 'Essa tentativa ainda ficou distante do modelo. Não desanime: comece ouvindo uma vez, repita apenas um pequeno trecho e depois junte as partes.';

  const nextStep = missing.length || extra.length
    ? 'Primeiro, repita a frase em blocos de 2 a 3 palavras, respeitando a ordem. Depois una os blocos.'
    : similar.length || wrong.length
      ? `Escolha a palavra “${(wrong[0] ?? similar[0])?.expected ?? expected[0] ?? ''}”, ouça isoladamente três vezes e repita lentamente antes de voltar à frase completa.`
      : 'Agora repita a frase mais uma vez no ritmo normal e tente manter a clareza até a última palavra.';

  return {
    score, words: aligned, feedback, strengths, improvements, nextStep,
    normalizedTarget: expected.join(' '), normalizedRecognized: heard.join(' '),
  };
}

export function usePronunciationScore(target: string, recognized: string, confidence = 0) {
  return useMemo(() => scorePronunciation(target, recognized, confidence), [target, recognized, confidence]);
}
