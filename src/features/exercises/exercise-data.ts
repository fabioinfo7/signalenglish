import { parseLessonContent } from '@/features/lessons/lesson-types';
import type { Json } from '@/integrations/supabase/types';
import type { ExerciseData } from './exercise-types';
import { createGap, scrambleWords } from './exercise-utils';

const minimalPairs = [
  { left: 'ship', right: 'sheep', left_pt: 'navio', right_pt: 'ovelha', answer: 'sheep' },
  { left: 'live', right: 'leave', left_pt: 'morar/viver', right_pt: 'sair/deixar', answer: 'leave' },
  { left: 'full', right: 'fool', left_pt: 'cheio', right_pt: 'bobo', answer: 'fool' },
  { left: 'think', right: 'sink', left_pt: 'pensar', right_pt: 'pia/afundar', answer: 'think' },
  { left: 'three', right: 'free', left_pt: 'três', right_pt: 'livre/grátis', answer: 'three' },
  { left: 'work', right: 'walk', left_pt: 'trabalho', right_pt: 'caminhar', answer: 'work' },
];

const numbers = [
  { prompt: 'Digite o número que você ouviu.', prompt_en: 'The room number is two zero four.', answer: '204', translation_pt: 'O número do quarto é 204.' },
  { prompt: 'Digite o horário que você ouviu.', prompt_en: 'The meeting starts at seven thirty.', answer: '7:30', translation_pt: 'A reunião começa às 7h30.' },
  { prompt: 'Digite o endereço IP que você ouviu.', prompt_en: 'The IP address is one nine two dot one six eight dot zero dot ten.', answer: '192.168.0.10', translation_pt: 'O endereço IP é 192.168.0.10.' },
  { prompt: 'Digite o código que você ouviu.', prompt_en: 'The access code is four eight two six.', answer: '4826', translation_pt: 'O código de acesso é 4826.' },
  { prompt: 'Escreva as letras usando o alfabeto fonético NATO.', prompt_en: 'Bravo, Alpha, Charlie.', answer: 'BAC', translation_pt: 'As letras são B, A e C.' },
];

export function buildExercisesFromLesson(value: Json): ExerciseData[] {
  const lesson = parseLessonContent(value);
  if (!lesson) return buildFallbackExercises();
  const firstDialogue = lesson.listening.dialogue[0];
  const secondDialogue = lesson.listening.dialogue[1] ?? firstDialogue;
  const fallbackPhrase = { en: 'I need help, please.', pt: 'Eu preciso de ajuda, por favor.' };
  const firstChunk = lesson.chunks.items[0] ?? lesson.shadowing.items[0] ?? fallbackPhrase;
  const shadow = lesson.shadowing.items[0] ?? firstChunk;
  const dictation = lesson.dictation.sentences[0] ?? firstChunk;
  const dialogueText = lesson.listening.dialogue.map(line => line.en).join(' ');
  const gap = createGap(firstChunk?.en ?? 'I need help, please.');
  const pair = minimalPairs[0]!;
  const options = [...new Set([firstDialogue?.pt ?? 'Eu preciso de ajuda.', secondDialogue?.pt ?? 'Eu trabalho embarcado.', 'A rede está fora do ar.', 'Por favor, repita.'])].slice(0, 4);
  const result: ExerciseData[] = [
    { id:'listen-1', type:'listen-and-choose', title_pt:'Escute e escolha', instruction_pt:'Ouça a frase sem olhar a resposta e escolha o significado.', prompt_en:firstDialogue?.en ?? 'Can you repeat, please?', translation_pt:firstDialogue?.pt ?? 'Você pode repetir, por favor?', answer:firstDialogue?.pt ?? 'Você pode repetir, por favor?', options },
    { id:'dictation-1', type:'dictation', title_pt:'Ditado curto', instruction_pt:'Ouça e escreva exatamente o que entendeu em inglês.', prompt_en:dictation.en, translation_pt:dictation.pt, answer:dictation.en },
    { id:'speed-1', type:'speed-ladder', title_pt:'Escada de velocidade', instruction_pt:'Ouça e repita. A velocidade aumenta a cada acerto.', prompt_en:firstChunk?.en ?? 'I work offshore.', translation_pt:firstChunk?.pt ?? 'Eu trabalho embarcado.', answer:firstChunk?.en ?? 'I work offshore.' },
    { id:'shadow-1', type:'shadowing', title_pt:'Repita com o modelo', instruction_pt:'Ouça, acompanhe a palavra destacada e repita em voz alta.', prompt_en:shadow.en, translation_pt:shadow.pt, answer:shadow.en },
    { id:'gap-1', type:'fill-the-gap', title_pt:'Complete a frase', instruction_pt:'Ouça a frase e preencha a palavra que falta.', prompt_en:gap.prompt, translation_pt:firstChunk?.pt ?? '', answer:gap.answer, voice_text:firstChunk?.en ?? '' },
    { id:'order-1', type:'word-order', title_pt:'Organize as palavras', instruction_pt:'Toque ou arraste as palavras para formar a frase correta.', prompt_en:firstChunk?.en ?? 'I work offshore.', translation_pt:firstChunk?.pt ?? 'Eu trabalho embarcado.', answer:firstChunk?.en ?? 'I work offshore.', words:scrambleWords(firstChunk?.en ?? 'I work offshore.') },
    { id:'minimal-1', type:'minimal-pairs', title_pt:'Sons parecidos', instruction_pt:'Ouça as duas palavras, escolha a que foi dita e depois fale a palavra.', prompt_en:pair.left+' / '+pair.right, translation_pt:pair.left_pt+' / '+pair.right_pt, answer:pair.answer, pair },
    { id:'numbers-1', type:'numbers-spelling', title_pt:'Números e soletração', instruction_pt:numbers[0]!.prompt, prompt_en:numbers[0]!.prompt_en, translation_pt:numbers[0]!.translation_pt, answer:numbers[0]!.answer, category:'number' },
    { id:'variety-1', type:'variety-listening', title_pt:'Ouça outros sotaques', instruction_pt:'Escute a mesma frase com as vozes em inglês disponíveis no navegador.', prompt_en:dialogueText || 'I work offshore. I help the team.', translation_pt:lesson.listening.dialogue.map(line=>line.pt).join(' '), answer:dialogueText || 'I work offshore. I help the team.' },
    { id:'loop-1', type:'ab-loop', title_pt:'Repita um trecho', instruction_pt:'Escolha a velocidade e repita o trecho até ficar confortável.', prompt_en:secondDialogue?.en ?? firstDialogue?.en ?? 'Can you help me?', translation_pt:secondDialogue?.pt ?? firstDialogue?.pt ?? 'Você pode me ajudar?', answer:secondDialogue?.en ?? firstDialogue?.en ?? 'Can you help me.' },
  ];
  return result;
}

export function buildFallbackExercises(): ExerciseData[] {
  return buildExercisesFromFallbackData();
}

function buildExercisesFromFallbackData(): ExerciseData[] {
  return [
    { id:'listen-1', type:'listen-and-choose', title_pt:'Escute e escolha', instruction_pt:'Ouça e escolha o significado correto.', prompt_en:'Can you repeat, please?', translation_pt:'Você pode repetir, por favor?', answer:'Você pode repetir, por favor?', options:['Você pode repetir, por favor?','A rede está fora do ar.','Eu trabalho embarcado.','Preciso de uma senha.'] },
    { id:'dictation-1', type:'dictation', title_pt:'Ditado curto', instruction_pt:'Ouça e escreva a frase em inglês.', prompt_en:'I need help, please.', translation_pt:'Eu preciso de ajuda, por favor.', answer:'I need help, please.' },
    { id:'speed-1', type:'speed-ladder', title_pt:'Escada de velocidade', instruction_pt:'Repita a frase. A velocidade aumenta a cada acerto.', prompt_en:'I work offshore.', translation_pt:'Eu trabalho embarcado.', answer:'I work offshore.' },
    { id:'shadow-1', type:'shadowing', title_pt:'Repetição guiada', instruction_pt:'Ouça e repita a frase.', prompt_en:'Please check the network.', translation_pt:'Por favor, verifique a rede.', answer:'Please check the network.' },
    { id:'gap-1', type:'fill-the-gap', title_pt:'Complete a frase', instruction_pt:'Complete a palavra que falta.', prompt_en:'I _____ help, please.', translation_pt:'Eu preciso de ajuda, por favor.', answer:'need', voice_text:'I need help, please.' },
    { id:'order-1', type:'word-order', title_pt:'Organize as palavras', instruction_pt:'Organize a frase na ordem correta.', prompt_en:'I work offshore.', translation_pt:'Eu trabalho embarcado.', answer:'I work offshore.', words:['offshore.','I','work'] },
    { id:'minimal-1', type:'minimal-pairs', title_pt:'Sons parecidos', instruction_pt:'Ouça e escolha a palavra que foi dita.', prompt_en:'ship / sheep', translation_pt:'navio / ovelha', answer:'sheep', pair:{left:'ship',right:'sheep',left_pt:'navio',right_pt:'ovelha'} },
    { id:'numbers-1', type:'numbers-spelling', title_pt:'Números e soletração', instruction_pt:numbers[0]!.prompt, prompt_en:numbers[0]!.prompt_en, translation_pt:numbers[0]!.translation_pt, answer:numbers[0]!.answer, category:'number' },
    { id:'variety-1', type:'variety-listening', title_pt:'Ouça outros sotaques', instruction_pt:'Escute a mesma frase com vozes diferentes.', prompt_en:'The network is down. I need help.', translation_pt:'A rede está fora do ar. Preciso de ajuda.', answer:'The network is down. I need help.' },
    { id:'loop-1', type:'ab-loop', title_pt:'Repita um trecho', instruction_pt:'Ajuste a velocidade e repita o trecho.', prompt_en:'Can you repeat, please?', translation_pt:'Você pode repetir, por favor?', answer:'Can you repeat, please?' },
  ];
}
