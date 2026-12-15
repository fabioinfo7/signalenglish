import { useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Headphones, Volume2, Award, Info } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { PronunciationPractice } from '@/features/pronunciation/pronunciation-practice';
import { useSpeech } from '@/hooks/use-speech';
import { normalizeSpeech } from '@/hooks/use-pronunciation-score';
import { supabase } from '@/integrations/supabase/client';
import { recordStudyStreak } from '@/features/progress/progress';
import type { Tables } from '@/integrations/supabase/types';
import { parseLessonContent } from './lesson-types';
import { getLessonGrammar } from './lesson-grammar';

type Lesson = Tables<'lessons'>;
type LessonDraft = {
  step: number;
  revealed: number[];
  showDialogue: boolean;
  showDialogueTranslation: boolean;
  grammarAnswers: Record<number, number>;
  grammarChecked: boolean;
  dictationAnswers: string[];
  checkedDictation: number[];
  practiceScores: Record<string, number | null>;
};
function readLessonDraft(key: string): Partial<LessonDraft> | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed: Partial<LessonDraft> = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}
const stepNames = ['Aquecimento','Ouvir primeiro','Entender a estrutura','Frases prontas','Shadowing','Produzir','Ditado curto','Mini-roleplay','Fechamento'];
const stepDescriptions = ['Revisar o que já apareceu','Escutar antes de ler','Aprender como o inglês funciona','Aprender expressões úteis','Praticar a pronúncia com propósito','Falar com suas próprias palavras','Treinar a compreensão auditiva','Simular uma situação real','Concluir e guardar o aprendizado'];

export function LessonPlayer({ lesson, userId, speechRate, voiceName, showTranslation, readFeedbackAloud, onBack, onCompleted }: { lesson: Lesson; userId: string; speechRate: number; voiceName: string; showTranslation: boolean; readFeedbackAloud: boolean; onBack: () => void; onCompleted: (score: number) => void }) {
  const content = useMemo(() => parseLessonContent(lesson.content), [lesson.content]);
  const speech = useSpeech(speechRate, voiceName);
  const queryClient = useQueryClient();
  const draftKey = `signalenglish:lesson-draft:${userId}:${lesson.id}`;
  const [initialDraft] = useState(() => readLessonDraft(draftKey));
  const [step, setStep] = useState(() => Math.max(0, Math.min(8, Number(initialDraft?.step) || 0)));
  const [revealed, setRevealed] = useState<number[]>(() => initialDraft?.revealed ?? []);
  const [showDialogue, setShowDialogue] = useState(() => initialDraft?.showDialogue ?? false);
  const [showDialogueTranslation, setShowDialogueTranslation] = useState(() => initialDraft?.showDialogueTranslation ?? false);
  const [grammarAnswers, setGrammarAnswers] = useState<Record<number, number>>(() => initialDraft?.grammarAnswers ?? {});
  const [grammarChecked, setGrammarChecked] = useState(() => initialDraft?.grammarChecked ?? false);
  const [dictationAnswers, setDictationAnswers] = useState<string[]>(() => initialDraft?.dictationAnswers ?? []);
  const [checkedDictation, setCheckedDictation] = useState<number[]>(() => initialDraft?.checkedDictation ?? []);
  const [practiceScores, setPracticeScores] = useState<Record<string, number | null>>(() => initialDraft?.practiceScores ?? {});
  const [saving, setSaving] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const dueQuery = useQuery({ queryKey:['lesson-due-cards',userId], queryFn:async()=> {
    const {data,error}=await supabase.from('srs_cards').select('*').eq('user_id',userId).lte('due_at',new Date().toISOString()).order('due_at').limit(5);
    if(error) throw new Error('Não foi possível carregar os cartões vencidos.');
    return data;
  }});
  useEffect(()=>{let active=true;const begin=async()=>{try{const {data:existing,error:readError}=await supabase.from('lesson_progress').select('id').eq('user_id',userId).eq('lesson_id',lesson.id).maybeSingle();if(readError){if(active)toast.error('Não foi possível verificar seu progresso nesta aula.');return;}if(!existing){const {error}=await supabase.from('lesson_progress').insert({user_id:userId,lesson_id:lesson.id,status:'in_progress'});if(error&&active)toast.error('Não foi possível registrar o início desta aula.');}}catch{if(active)toast.error('Não foi possível registrar o início desta aula. Confira sua conexão.');}};void begin();return()=>{active=false;};},[lesson.id,userId]);
  useEffect(() => {
    try {
      const draft: LessonDraft = { step, revealed, showDialogue, showDialogueTranslation, grammarAnswers, grammarChecked, dictationAnswers, checkedDictation, practiceScores };
      window.localStorage.setItem(draftKey, JSON.stringify(draft));
    } catch {
      toast.error('Não foi possível guardar temporariamente seu progresso neste navegador.');
    }
  }, [draftKey, step, revealed, showDialogue, showDialogueTranslation, grammarAnswers, grammarChecked, dictationAnswers, checkedDictation, practiceScores]);
  const grammar = useMemo(() => getLessonGrammar(lesson.title), [lesson.title]);
  if (!content) return <section className="rounded-2xl border border-border bg-card p-5"><p>O conteúdo desta aula está incompleto. Avise o suporte.</p><Button onClick={onBack}>Voltar às aulas</Button></section>;
  const grammarScore = grammarChecked ? Math.round(grammar.questions.filter((question,index)=>grammarAnswers[index]===question.correctIndex).length/grammar.questions.length*100) : null;
  const dictationScore = checkedDictation.length ? Math.round(checkedDictation.filter(index=>normalizeSpeech(dictationAnswers[index]??'').join(' ')===normalizeSpeech(content.dictation.sentences[index]?.en??'').join(' ')).length/checkedDictation.length*100) : 0;
  const shadowScores = content.shadowing.items.map((_,index)=>practiceScores['shadow-'+index]).filter((score):score is number=>score!==undefined&&score!==null);
  const shadowComplete = shadowScores.length===content.shadowing.items.length;
  const scoreForStep = (index:number) => index===2 ? grammarScore : index===4 ? (shadowComplete?Math.round(shadowScores.reduce((a,b)=>a+b,0)/shadowScores.length):null) : index===5 ? practiceScores['produce']??null : index===6 ? (checkedDictation.length===content.dictation.sentences.length?dictationScore:null) : index===7 ? practiceScores['roleplay']??null : 100;
  const allScores = stepNames.map((_,index)=>scoreForStep(index));
  const averageScore = Math.round(allScores.reduce<number>((sum,value)=>sum+(value??0),0)/allScores.length);
  // A etapa final deve sempre abrir; a conclusão ainda valida se todas as notas foram registradas.
  const stepReady = step===7 ? true : step===2 ? (grammarScore??0)>=67 : scoreForStep(step)!==null;
  const helpText = [
    'Leia a palavra em inglês, tente lembrar o significado e toque em “Revelar resposta”. Os cartões vencidos são revisões anteriores.',
    'Primeiro escute o diálogo sem texto. Depois abra o diálogo em inglês e confira a tradução.',
    'Leia a explicação, observe a fórmula e os exemplos. Depois responda às perguntas para provar que entendeu a estrutura.',
    'Observe como cada expressão é formada, entenda o significado e ouça os exemplos.',
    'Ouça a frase e grave sua voz. O navegador compara a transcrição com a frase-modelo.',
    'Use a estrutura aprendida para responder à pergunta com suas próprias palavras.',
    'Ouça sem olhar o texto, digite o que entendeu e confira a resposta.',
    'Leia a situação e responda em voz alta como se estivesse falando com um colega ou usuário.',
    'Confira o resumo e os cartões novos. Para concluir, sua média precisa ser de pelo menos 70 pontos.'
  ][step] ?? 'Siga a orientação desta etapa. Você pode voltar e tentar novamente.';
  async function finishLesson() {
    if (!content) return;
    if (!allScores.every(value=>value!==null)) { toast.error('Conclua todas as etapas antes de finalizar.'); return; }
    setSaving(true);
    const {data:previousProgress,error:readProgressError}=await supabase.from('lesson_progress').select('status,score').eq('user_id',userId).eq('lesson_id',lesson.id).maybeSingle();
    if(readProgressError){setSaving(false);toast.error('Não foi possível conferir seu progresso antes de concluir. Tente novamente.');return;}
    const alreadyPassed=previousProgress?.status==='completed'&&(previousProgress.score??0)>=70;
    const {error}=await supabase.from('lesson_progress').upsert({user_id:userId,lesson_id:lesson.id,status:'completed',score:averageScore,completed_at:new Date().toISOString()},{onConflict:'user_id,lesson_id'});
    if(error){setSaving(false);toast.error('Não foi possível salvar sua conclusão. Tente novamente.');return;}
    {
      const earnsXp = !alreadyPassed && averageScore >= 70;
      const {error:sessionError}=await supabase.from('study_sessions').insert({
        user_id:userId,
        minutes:lesson.est_minutes,
        xp:earnsXp?content.closing.xp:0,
        kind:alreadyPassed?'lesson-review':'lesson',
      });
      if(sessionError)toast.error('A aula foi concluída, mas não foi possível registrar seu tempo de estudo.');
      else {
        try { await recordStudyStreak(userId); }
        catch { toast.error('A aula foi concluída, mas não foi possível atualizar sua sequência de estudos.'); }
      }
    }
    const fronts=content.closing.cards.map(card=>card.front);
    if(fronts.length){
      const {data:existing,error:readError}=await supabase.from('srs_cards').select('front').eq('user_id',userId).in('front',fronts);
      if(readError){toast.error('A aula foi concluída, mas não foi possível verificar os cartões novos.');}
      else {
        const known=new Set((existing??[]).map(card=>card.front.toLowerCase()));
        const fresh=content.closing.cards.filter(card=>!known.has(card.front.toLowerCase())).map(card=>({user_id:userId,front:card.front,back:card.back}));
        if(fresh.length){const {error:cardError}=await supabase.from('srs_cards').insert(fresh);if(cardError)toast.error('A aula foi concluída, mas os cartões novos não foram salvos.');}
      }
    }
    try { window.localStorage.removeItem(draftKey); } catch { /* O progresso concluído já está salvo no servidor. */ }
    await queryClient.invalidateQueries({queryKey:['lesson-progress',userId]});
    await queryClient.invalidateQueries({queryKey:['lesson-due-cards',userId]});
    setSaving(false);toast.success('Lição concluída! Seus cartões novos foram enviados à revisão.');onCompleted(averageScore);
  }
  function checkDictation(index:number) {
    if(!dictationAnswers[index]?.trim()){toast.error('Digite o que você ouviu antes de conferir.');return;}
    setCheckedDictation(previous=>previous.includes(index)?previous:[...previous,index]);
  }
  function setPractice(key:string,score:number|null){setPracticeScores(previous=>({...previous,[key]:score}));}
  const renderPractice = (key:string,target:string,translation:string) => <div className="space-y-2"><PronunciationPractice target={target} translation={translation} rate={speechRate} voiceName={voiceName} showTranslation={showTranslation} readFeedbackAloud={readFeedbackAloud} onScore={score=>setPractice(key,score)}/>{practiceScores[key]!==undefined&&practiceScores[key]!==null&&<p className="text-sm text-primary">Resultado registrado nesta etapa: {practiceScores[key]} pontos.</p>}</div>;
  return <main className="mx-auto max-w-4xl space-y-5 pb-28">
    <div className="flex items-center justify-between gap-3"><Button variant="ghost" onClick={onBack}><ArrowLeft/>Voltar às aulas</Button><span className="text-xs text-muted-foreground">{lesson.est_minutes} min · A1</span></div>
    <header className="space-y-2"><div className="eyebrow">SUA AULA · ETAPA {step+1} DE 9</div><h1 className="text-2xl font-bold sm:text-3xl">{lesson.title_pt}</h1><p className="text-muted-foreground">{lesson.title}</p><Progress value={(step+1)/9*100}/><div className="flex justify-between text-xs text-muted-foreground"><span>{stepNames[step]}</span><span>{step+1}/9</span></div></header>
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-7 space-y-5">
      <div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary"><BookOpen/></span><div><h2 className="text-xl font-semibold">{stepNames[step]}</h2><p className="text-sm text-muted-foreground">{stepDescriptions[step]}</p></div></div>
      {step===0&&<div className="space-y-4"><p>{content.warmup.instruction_pt}</p>{dueQuery.isError&&<p role="alert" className="rounded-xl bg-muted p-4 text-sm">Não foi possível carregar os cartões de revisão. Você pode continuar a aula.</p>}{!dueQuery.isError&&(dueQuery.data??[]).length===0&&<p className="rounded-xl bg-muted p-4 text-sm">Você ainda não tem cartões vencidos. Tudo certo — vamos começar!</p>}{(dueQuery.data??[]).map((card,index)=><div key={card.id} className="rounded-xl border border-border p-4"><div className="flex items-center justify-between gap-2"><strong>{card.front}</strong><Button size="sm" variant="outline" onClick={()=>setRevealed(old=>old.includes(index)?old.filter(x=>x!==index):[...old,index])}>{revealed.includes(index)?'Ocultar':'Revelar resposta'}</Button></div>{revealed.includes(index)&&<p className="mt-2 text-muted-foreground">{card.back}</p>}</div>)}<p className="text-xs text-muted-foreground">Até cinco cartões vencidos aparecem aqui.</p></div>}
      {step===1&&<div className="space-y-4"><p>{content.listening.instruction_pt}</p><Button className="min-h-12" onClick={()=>speech.speak(content.listening.dialogue.map(line=>line.en).join(' '))}><Headphones/>Ouvir diálogo sem texto</Button><div className="flex flex-wrap gap-2"><Button variant="outline" onClick={()=>setShowDialogue(true)}>Mostrar diálogo em inglês</Button><Button variant="outline" onClick={()=>setShowDialogue(false)}>Ocultar diálogo</Button>{showTranslation&&<Button variant="outline" onClick={()=>setShowDialogueTranslation(true)}>Mostrar tradução em português</Button>}</div>{showDialogue&&<div className="space-y-3 rounded-xl bg-muted p-4">{content.listening.dialogue.map((line,index)=><div key={index}><strong>{line.speaker}: {line.en}</strong>{showTranslation&&showDialogueTranslation&&<p className="text-sm text-muted-foreground">{line.pt}</p>}</div>)}</div>}</div>}
      {step===2&&<div className="space-y-5"><div className="rounded-xl bg-primary/5 border border-primary/20 p-4 space-y-2"><p className="text-xs font-semibold uppercase tracking-wider text-primary">AULA DE GRAMÁTICA · ENTENDA ANTES DE PRATICAR</p><h3 className="text-lg font-bold">{grammar.title}</h3><p className="text-sm text-muted-foreground">{grammar.objective}</p></div><p>{grammar.explanation}</p><div className="rounded-xl bg-muted p-4"><p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">FÓRMULA PARA MONTAR A FRASE</p><pre className="whitespace-pre-wrap font-sans text-sm font-semibold">{grammar.formula}</pre></div><div className="space-y-2">{grammar.notes.map((note,index)=><div key={index} className="flex gap-2 text-sm"><span className="text-primary">•</span><p>{note}</p></div>)}</div><div className="space-y-3"><h4 className="font-semibold">Veja como funciona na prática</h4>{grammar.examples.map((example,index)=><div key={index} className="rounded-xl border border-border p-3"><strong>{example.en}</strong><p className="text-sm text-muted-foreground">{example.pt}</p><p className="mt-1 text-xs text-primary">{example.focus}</p><Button size="sm" variant="ghost" onClick={()=>speech.speak(example.en)}><Volume2/>Ouvir exemplo</Button></div>)}</div><div className="space-y-3 border-t border-border pt-4"><div><h4 className="font-semibold">Agora veja se você entendeu</h4><p className="text-sm text-muted-foreground">Responda às perguntas. Você precisa acertar pelo menos 2 das 3 perguntas para avançar; pode tentar novamente quantas vezes precisar.</p></div>{grammar.questions.map((question,index)=><div key={index} className="space-y-2 rounded-xl border border-border p-3"><p className="font-medium">{index+1}. {question.prompt}</p><div className="grid gap-2">{question.options.map((option,optionIndex)=><button key={option} type="button" disabled={grammarChecked} onClick={()=>setGrammarAnswers(previous=>({...previous,[index]:optionIndex}))} className={'rounded-lg border px-3 py-2 text-left text-sm transition-colors '+(grammarAnswers[index]===optionIndex?'border-primary bg-primary/10':'border-border hover:bg-muted')}>{option}</button>)}</div>{grammarChecked&&<div className="rounded-lg bg-muted p-3 text-sm"><strong className={grammarAnswers[index]===question.correctIndex?'text-primary':'text-destructive'}>{grammarAnswers[index]===question.correctIndex?'Correto!':'Vamos corrigir:'}</strong><p>{question.explanation}</p></div>}</div>)}</div>{!grammarChecked?<Button className="w-full" disabled={Object.keys(grammarAnswers).length!==grammar.questions.length} onClick={()=>setGrammarChecked(true)}>Conferir meu entendimento</Button>:<div className="space-y-3"><p className="text-center text-lg font-bold">Sua nota: {grammarScore}/100</p>{(grammarScore??0)>=70?<p className="text-center text-sm text-primary">Você compreendeu a estrutura. Agora vamos usar isso nas frases.</p>:<p className="text-center text-sm text-muted-foreground">Revise a explicação e tente novamente. Errar faz parte do aprendizado.</p>}<Button className="w-full" variant="outline" onClick={()=>{setGrammarAnswers({});setGrammarChecked(false);}}>Estudar e tentar novamente</Button></div>}</div>}
      {step===3&&<div className="space-y-4"><p>{content.chunks.instruction_pt}</p>{content.chunks.items.map((item,index)=><div key={index} className="flex items-center justify-between gap-3 rounded-xl border border-border p-3"><div><strong>{item.en}</strong>{showTranslation&&<p className="text-sm text-muted-foreground">{item.pt}</p>}</div><Button size="icon" variant="outline" aria-label={'Ouvir '+item.en} onClick={()=>speech.speak(item.en)}><Volume2/></Button></div>)}</div>}
      {step===4&&<div className="space-y-4"><p>{content.shadowing.instruction_pt}</p>{content.shadowing.items.map((item,index)=><div key={index} className="space-y-2 rounded-xl border border-border p-3"><div className="flex items-center justify-between gap-2"><div><strong>{index+1}. {item.en}</strong>{showTranslation&&<p className="text-sm text-muted-foreground">{item.pt}</p>}</div><Button size="sm" variant="outline" onClick={()=>speech.speak(item.en)}><Volume2/>Ouvir</Button></div>{renderPractice('shadow-'+index,item.en,item.pt)}</div>)}</div>}
      {step===5&&<div className="space-y-4"><div className="rounded-xl bg-muted p-4"><p className="text-sm text-muted-foreground">{content.produce.question_pt}</p><strong className="text-lg">{content.produce.question_en}</strong></div>{renderPractice('produce',content.produce.target_en,content.produce.target_pt)}</div>}
      {step===6&&<div className="space-y-4"><p>{content.dictation.instruction_pt}</p>{content.dictation.sentences.map((item,index)=><div key={index} className="space-y-2 rounded-xl border border-border p-4"><div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" onClick={()=>speech.speak(item.en,{rate:0.95})}><Volume2/>Ouvir</Button><Button size="sm" variant="outline" onClick={()=>speech.speak(item.en,{rate:0.55})}>Ouvir devagar</Button></div><label className="block text-sm font-medium" htmlFor={'dictation-'+index}>Frase {index+1}<input id={'dictation-'+index} className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2" value={dictationAnswers[index]??''} disabled={checkedDictation.includes(index)} onChange={event=>setDictationAnswers(old=>{const next=[...old];next[index]=event.target.value;return next;})}/></label><Button size="sm" onClick={()=>checkDictation(index)} disabled={checkedDictation.includes(index)}>Conferir resposta</Button>{checkedDictation.includes(index)&&<div className="text-sm"><p>{normalizeSpeech(dictationAnswers[index]??'').join(' ')===normalizeSpeech(item.en).join(' ')?'Muito bem! Você escreveu a frase corretamente.':'Vamos comparar com calma. Confira a frase-modelo abaixo.'}</p><strong>{item.en}</strong>{showTranslation&&<p className="text-muted-foreground">{item.pt}</p>}<Button size="sm" variant="outline" onClick={()=>{setCheckedDictation(old=>old.filter(value=>value!==index));setDictationAnswers(old=>{const next=[...old];next[index]='';return next;});}}>Tentar novamente</Button></div>}</div>)}{checkedDictation.length===content.dictation.sentences.length&&<p className="font-semibold text-primary">Nota do ditado: {dictationScore}/100</p>}</div>}
      {step===7&&<div className="space-y-4"><div className="rounded-xl bg-muted p-4"><p>{content.roleplay.scenario_pt}</p><strong>{content.roleplay.prompt_en}</strong>{showTranslation&&<p className="text-sm text-muted-foreground">{content.roleplay.prompt_pt}</p>}</div><Button variant="outline" onClick={()=>speech.speak(content.roleplay.prompt_en)}><Volume2/>Ouvir situação</Button>{renderPractice('roleplay',content.roleplay.target_en,content.roleplay.target_pt)}</div>}
      {step===8&&<div className="space-y-4"><div className="flex items-center gap-2 text-primary"><Award/><strong>Você chegou ao final desta aula!</strong></div><p>{content.closing.summary_pt}</p><div className="rounded-xl bg-muted p-4"><p className="text-sm text-muted-foreground">Pontuação média desta aula</p><strong className="text-3xl">{averageScore}/100</strong><p className="text-sm text-muted-foreground">XP ao concluir: +{content.closing.xp}</p></div>{content.closing.cards.map(card=><div key={card.front} className="flex justify-between gap-3 rounded-xl border border-border p-3"><strong>{card.front}</strong><span className="text-sm text-muted-foreground">{card.back}</span></div>)}{averageScore<70&&<p className="text-sm text-amber-500">Sua média está abaixo de 70. Você pode repetir as etapas ou pular com aviso na lista de aulas.</p>}<Button className="w-full min-h-12" disabled={saving||averageScore<70} onClick={()=>void finishLesson()}><CheckCircle2/>{saving?'Salvando...':'Concluir aula e guardar cartões'}</Button></div>}
      {step<8&&<div className="flex items-center justify-between border-t border-border pt-4"><Button variant="ghost" disabled={step===0} onClick={()=>setStep(value=>Math.max(0,value-1))}>Anterior</Button><Button disabled={!stepReady} onClick={()=>setStep(value=>Math.min(8,value+1))}>Próxima etapa <ArrowRight/></Button></div>}
    </section>
    <p className="flex gap-2 text-xs text-muted-foreground"><Info size={16} className="shrink-0"/>Todas as instruções e explicações ficam em português. As frases de treino aparecem em inglês com tradução disponível.</p>
    <div className="fixed bottom-24 right-4 z-40"><Button variant="outline" className="shadow-lg" onClick={()=>setShowHelp(value=>!value)} aria-expanded={showHelp}><Info size={17}/>Não entendi</Button>{showHelp&&<div role="dialog" aria-label="Ajuda desta etapa" className="mt-2 w-[min(88vw,22rem)] rounded-xl border border-border bg-card p-4 shadow-xl"><strong className="block mb-2">Vamos por partes</strong><p className="text-sm text-muted-foreground">{helpText}</p><Button size="sm" className="mt-3" onClick={()=>setShowHelp(false)}>Entendi</Button></div>}</div>
  </main>;
}
