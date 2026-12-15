import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Clock3, Headphones, RotateCcw, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { supabase } from '@/integrations/supabase/client';
import { ExerciseView } from './exercise-components';
import { EXERCISE_TYPE_LABELS, type ExerciseData, type ExerciseResult } from './exercise-types';
import { getAdaptiveExerciseBatch, getAdaptiveSessionFeedback, type AdaptiveFeedback, type AdaptiveSource } from './adaptive-exercises';
import { recordStudyStreak } from '@/features/progress/progress';

type Props = {
  exercises: ExerciseData[];
  userId: string;
  lessonId?: string | undefined;
  speechRate?: number;
  voiceName?: string;
  showTranslation?: boolean;
};

function formatTime(seconds: number) {
  return Math.floor(seconds / 60)+':'+String(seconds % 60).padStart(2,'0');
}

export function ExerciseRunner({ exercises, userId, lessonId, speechRate=.8, voiceName='', showTranslation=true }: Props) {
  const [sessionExercises,setSessionExercises]=useState(exercises);
  const [batchSource,setBatchSource]=useState<AdaptiveSource>('local');
  const [generating,setGenerating]=useState(false);
  const [index,setIndex]=useState(0);
  const [results,setResults]=useState<Record<string,ExerciseResult>>({});
  const [saving,setSaving]=useState(false);
  const [seconds,setSeconds]=useState(300);
  const [timeExpired,setTimeExpired]=useState(false);
  const [started,setStarted]=useState(false);
  const [feedback,setFeedback]=useState<AdaptiveFeedback|null>(null);
  const [feedbackLoading,setFeedbackLoading]=useState(false);
  const sessionRecorded = useRef(false);
  const current=sessionExercises[index];
  const completed=Object.keys(results).length;
  const progress=sessionExercises.length?Math.round(completed/sessionExercises.length*100):0;
  const finished=started&&(completed===sessionExercises.length||timeExpired);
  const totalScore=useMemo(()=>{const values=Object.values(results);return values.length?Math.round(values.reduce((sum,item)=>sum+item.score,0)/values.length):0;},[results]);

  useEffect(()=>{
    if(!started||finished)return;
    const timer=window.setInterval(()=>setSeconds(value=>{if(value<=1){window.clearInterval(timer);setTimeExpired(true);return 0;}return value-1;}),1000);
    return ()=>window.clearInterval(timer);
  },[started,finished]);

  useEffect(()=>{
    if(!finished||feedback||feedbackLoading||!completed)return;
    setFeedbackLoading(true);
    void getAdaptiveSessionFeedback(Object.values(results))
      .then(setFeedback)
      .finally(()=>setFeedbackLoading(false));
  },[finished,feedback,feedbackLoading,completed,results]);

  useEffect(() => {
    if (!finished || !completed || sessionRecorded.current) return;
    sessionRecorded.current = true;
    const minutes = Math.max(1, Math.ceil((300 - seconds) / 60));
    const correctCount = Object.values(results).filter(result => result.correct).length;
    const savePracticeSession = async () => {
      const { error } = await supabase.from('study_sessions').insert({
        user_id: userId,
        kind: 'practice',
        minutes,
        xp: Math.max(5, correctCount * 5),
      });
      if (error) {
        toast.error('Treino concluído, mas não foi possível registrar seu progresso.');
        return;
      }
      try { await recordStudyStreak(userId); }
      catch { toast.error('Treino concluído, mas não foi possível atualizar sua sequência.'); }
    };
    void savePracticeSession().catch(() => toast.error('Não foi possível registrar esta sessão de treino.'));
  },[finished,completed,seconds,results,userId]);

  async function startSession() {
    sessionRecorded.current = false;
    setGenerating(true);
    try {
      const batch=await getAdaptiveExerciseBatch(exercises,lessonId);
      setSessionExercises(batch.exercises.length?batch.exercises:exercises);
      setBatchSource(batch.source);
    } catch {
      setSessionExercises(exercises);
      setBatchSource('local');
      toast.info('A IA não está disponível agora. Vamos continuar com os exercícios locais.');
    } finally {
      setIndex(0);
      setResults({});
      setFeedback(null);
      setTimeExpired(false);
      setSeconds(300);
      setStarted(true);
      setGenerating(false);
    }
  }

  async function persistAttempt(exercise:ExerciseData,result:ExerciseResult,complete:boolean) {
    if(complete&&results[exercise.id])return;
    setSaving(true);
    const {error}=await supabase.from('exercise_attempts').insert({
      user_id:userId,lesson_id:lessonId??null,exercise_type:exercise.type,
      prompt_en:exercise.prompt_en,expected_answer:result.expectedAnswer??exercise.answer,given_answer:result.answer,
      is_correct:result.correct,score:result.score,metadata:{title_pt:exercise.title_pt},
    });
    if(error)toast.error('Não foi possível salvar este resultado. Ele ficará visível nesta sessão.');
    if(!result.correct){
      const {data:existing,error:readError}=await supabase.from('srs_cards').select('id').eq('user_id',userId).eq('front',result.expectedAnswer??(exercise.type==='listen-and-choose'?exercise.prompt_en:exercise.answer)).limit(1).maybeSingle();
      if(readError)toast.error('Não foi possível consultar seus cartões de revisão.');
      else if(existing){const {error:updateError}=await supabase.from('srs_cards').update({last_result:'again',due_at:new Date().toISOString(),repetitions:0}).eq('id',existing.id);if(updateError)toast.error('Não foi possível atualizar o cartão para revisão.');}
      else {const {error:cardError}=await supabase.from('srs_cards').insert({user_id:userId,front:result.expectedAnswer??(exercise.type==='listen-and-choose'?exercise.prompt_en:exercise.answer),back:(result.translation??exercise.translation_pt)||'Revise esta expressão em inglês.',last_result:'again',due_at:new Date().toISOString()});if(cardError)toast.error('Não foi possível criar o cartão de revisão para este erro.');}
    }
    if(complete)setResults(old=>({...old,[exercise.id]:result}));
    setSaving(false);
  }
  async function recordResult(exercise:ExerciseData,result:ExerciseResult){await persistAttempt(exercise,result,true);}
  async function recordAttempt(exercise:ExerciseData,result:ExerciseResult){await persistAttempt(exercise,result,false);}

  function restart(){
    sessionRecorded.current = false;
    setIndex(0);setSessionExercises(exercises);setResults({});setSeconds(300);
    setTimeExpired(false);setStarted(false);setFeedback(null);setBatchSource('local');
  }

  if(!exercises.length)return <Card><CardContent className="p-6 text-sm text-muted-foreground">Ainda não há exercícios disponíveis. Abra uma aula para carregar o conteúdo.</CardContent></Card>;
  if(!started)return <Card className="border-primary/20"><CardHeader><div className="flex items-center gap-3"><span className="grid size-12 place-items-center rounded-xl bg-primary/10 text-primary"><Headphones/></span><div><CardTitle>Sessão inteligente de prática</CardTitle><p className="text-sm text-muted-foreground">5 minutos · exercícios adaptativos · feedback individual</p></div></div></CardHeader><CardContent className="space-y-4"><p className="text-sm text-muted-foreground">A sessão monta uma sequência variada com base no conteúdo da aula. A IA é usada em lote quando disponível; se não estiver, o treino local continua normalmente.</p><div className="flex items-center gap-2 text-sm"><Clock3 size={16}/> Tempo disponível: 05:00</div><Button className="w-full" onClick={()=>void startSession()} disabled={generating}>{generating?'Preparando seus exercícios…':'Começar sessão'}</Button></CardContent></Card>;
  if(finished)return <Card><CardHeader><div className="flex items-center gap-3 text-primary"><CheckCircle2 size={28}/><CardTitle>Sessão finalizada</CardTitle></div></CardHeader><CardContent className="space-y-4"><p>{timeExpired?'O tempo de cinco minutos terminou.':'Você concluiu todos os exercícios.'}</p><div className="rounded-xl bg-muted p-4"><p className="text-sm text-muted-foreground">Exercícios respondidos</p><p className="text-2xl font-bold">{completed} de {sessionExercises.length}</p><p className="mt-2 text-sm text-muted-foreground">Média desta sessão</p><p className="text-2xl font-bold">{totalScore} pontos</p></div>
    {feedbackLoading&&<p className="text-sm text-muted-foreground">Preparando sua orientação personalizada…</p>}
    {feedback&&<div className="space-y-3 rounded-xl border border-primary/20 p-4"><div className="flex items-center gap-2 font-semibold"><Sparkles size={17}/>{feedback.headline}</div><p className="text-sm">{feedback.summary}</p>{feedback.strengths.length>0&&<div><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Pontos positivos</p><ul className="mt-1 list-disc pl-5 text-sm">{feedback.strengths.map((item,i)=><li key={i}>{item}</li>)}</ul></div>}{feedback.focus.length>0&&<div><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Vamos reforçar</p><ul className="mt-1 list-disc pl-5 text-sm">{feedback.focus.map((item,i)=><li key={i}>{item}</li>)}</ul></div>}<div className="rounded-lg bg-muted p-3"><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Próximo passo</p><p className="mt-1 text-sm">{feedback.nextStep}</p></div><p className="text-xs text-muted-foreground">{feedback.source==='ai'?'Orientação personalizada pela IA.':'Orientação gerada pelo sistema local.'}</p></div>}
    <p className="text-sm text-muted-foreground">Os erros continuam sendo enviados para sua revisão quando o salvamento está disponível.</p><Button className="w-full" onClick={restart}><RotateCcw className="mr-2"/>Fazer outra sessão</Button></CardContent></Card>;

  return <Card>
    <CardHeader className="space-y-3">
      <div className="flex items-center justify-between gap-3"><span className="text-xs font-semibold tracking-widest text-primary">TREINO ADAPTATIVO · {index+1}/{sessionExercises.length}</span><span className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-sm tabular-nums"><Clock3 size={15}/>{formatTime(seconds)}</span></div>
      <Progress value={progress}/>
      <div><CardTitle>{current?.title_pt}</CardTitle><p className="text-sm text-muted-foreground">{current?EXERCISE_TYPE_LABELS[current.type]:''}</p></div>
    </CardHeader>
    <CardContent className="space-y-5">
      {current&&<ExerciseView key={current.id} exercise={current} onComplete={result=>void recordResult(current,result)} onAttempt={result=>void recordAttempt(current,result)} speechRate={speechRate} voiceName={voiceName} showTranslation={showTranslation}/>}
      {results[current?.id??'']&&<div className="rounded-lg bg-muted p-3 text-sm" role="status">{results[current?.id??'']?.correct?'Resposta registrada como correta.':'Seu erro foi registrado para revisão.'}</div>}
      <div className="flex gap-2"><Button variant="outline" className="flex-1" onClick={()=>setIndex(value=>Math.max(0,value-1))} disabled={index===0||saving}>Anterior</Button><Button className="flex-1" onClick={()=>setIndex(value=>value+1)} disabled={!results[current?.id??'']||saving}>{saving?'Salvando…':index===sessionExercises.length-1?'Concluir':'Próximo'}</Button></div>
      <div className="flex items-center justify-between gap-3"><p className="text-xs text-muted-foreground">Sequência {batchSource==='ai'?'criada com IA':batchSource==='cache'?'reaproveitada do cache':'gerada localmente'} · sessão de cinco minutos.</p><Button variant="ghost" size="sm" onClick={()=>setTimeExpired(true)} disabled={saving}>Encerrar sessão</Button></div>
    </CardContent>
  </Card>;
}
