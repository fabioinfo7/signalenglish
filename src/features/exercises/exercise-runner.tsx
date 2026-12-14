import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Clock3, Headphones, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { supabase } from '@/integrations/supabase/client';
import { ExerciseView } from './exercise-components';
import { EXERCISE_TYPE_LABELS, type ExerciseData, type ExerciseResult } from './exercise-types';

type Props = {
  exercises: ExerciseData[];
  userId: string;
  lessonId?: string;
  speechRate?: number;
  voiceName?: string;
  showTranslation?: boolean;
};

function formatTime(seconds: number) {
  return Math.floor(seconds / 60)+':'+String(seconds % 60).padStart(2,'0');
}

export function ExerciseRunner({ exercises, userId, lessonId, speechRate=.8, voiceName='', showTranslation=true }: Props) {
  const [index,setIndex]=useState(0);
  const [results,setResults]=useState<Record<string,ExerciseResult>>({});
  const [saving,setSaving]=useState(false);
  const [seconds,setSeconds]=useState(300);
  const [timeExpired,setTimeExpired]=useState(false);
  const [started,setStarted]=useState(false);
  const current=exercises[index];
  const completed=Object.keys(results).length;
  const progress=exercises.length?Math.round(completed/exercises.length*100):0;
  const finished=completed===exercises.length||timeExpired;
  const totalScore=useMemo(()=>{const values=Object.values(results);return values.length?Math.round(values.reduce((sum,item)=>sum+item.score,0)/values.length):0;},[results]);

  useEffect(()=>{
    if(!started||finished)return;
    const timer=window.setInterval(()=>setSeconds(value=>{if(value<=1){window.clearInterval(timer);setTimeExpired(true);return 0;}return value-1;}),1000);
    return ()=>window.clearInterval(timer);
  },[started,finished]);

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

  function restart(){setIndex(0);setResults({});setSeconds(300);setTimeExpired(false);setStarted(false);}

  if(!exercises.length)return <Card><CardContent className="p-6 text-sm text-muted-foreground">Ainda não há exercícios disponíveis. Abra uma aula para carregar o conteúdo.</CardContent></Card>;
  if(!started)return <Card className="border-primary/20"><CardHeader><div className="flex items-center gap-3"><span className="grid size-12 place-items-center rounded-xl bg-primary/10 text-primary"><Headphones/></span><div><CardTitle>Sessão rápida de escuta</CardTitle><p className="text-sm text-muted-foreground">5 minutos · exercícios variados · correções em português</p></div></div></CardHeader><CardContent className="space-y-4"><p className="text-sm text-muted-foreground">Você vai praticar compreensão auditiva, escrita, pronúncia e sotaques. Cada erro poderá virar um cartão de revisão.</p><div className="flex items-center gap-2 text-sm"><Clock3 size={16}/> Tempo disponível: 05:00</div><Button className="w-full" onClick={()=>setStarted(true)}>Começar sessão</Button></CardContent></Card>;
  if(finished)return <Card><CardHeader><div className="flex items-center gap-3 text-primary"><CheckCircle2 size={28}/><CardTitle>Sessão finalizada</CardTitle></div></CardHeader><CardContent className="space-y-4"><p>{timeExpired?'O tempo de cinco minutos terminou.':'Você concluiu todos os exercícios.'}</p><div className="rounded-xl bg-muted p-4"><p className="text-sm text-muted-foreground">Exercícios respondidos</p><p className="text-2xl font-bold">{completed} de {exercises.length}</p><p className="mt-2 text-sm text-muted-foreground">Média desta sessão</p><p className="text-2xl font-bold">{totalScore} pontos</p></div><p className="text-sm text-muted-foreground">Seus erros foram enviados para a revisão quando o salvamento estava disponível.</p><Button className="w-full" onClick={restart}><RotateCcw className="mr-2"/>Fazer outra sessão</Button></CardContent></Card>;

  return <Card>
    <CardHeader className="space-y-3">
      <div className="flex items-center justify-between gap-3"><span className="text-xs font-semibold tracking-widest text-primary">TREINO RÁPIDO · {index+1}/{exercises.length}</span><span className="inline-flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-sm tabular-nums"><Clock3 size={15}/>{formatTime(seconds)}</span></div>
      <Progress value={progress}/>
      <div><CardTitle>{current?.title_pt}</CardTitle><p className="text-sm text-muted-foreground">{current?EXERCISE_TYPE_LABELS[current.type]:''}</p></div>
    </CardHeader>
    <CardContent className="space-y-5">
      {current&&<ExerciseView key={current.id} exercise={current} onComplete={result=>void recordResult(current,result)} onAttempt={result=>void recordAttempt(current,result)} speechRate={speechRate} voiceName={voiceName} showTranslation={showTranslation}/>}
      {results[current?.id??'']&&<div className="rounded-lg bg-muted p-3 text-sm" role="status">{results[current?.id??'']?.correct?'Resposta registrada como correta.':'Seu erro foi registrado para revisão.'}</div>}
      <div className="flex gap-2"><Button variant="outline" className="flex-1" onClick={()=>setIndex(value=>Math.max(0,value-1))} disabled={index===0||saving}>Anterior</Button><Button className="flex-1" onClick={()=>setIndex(value=>value+1)} disabled={!results[current?.id??'']||saving}>{saving?'Salvando…':index===exercises.length-1?'Concluir':'Próximo'}</Button></div>
      <div className="flex items-center justify-between gap-3"><p className="text-xs text-muted-foreground">A sessão é limitada a cinco minutos.</p><Button variant="ghost" size="sm" onClick={()=>setTimeExpired(true)} disabled={saving}>Encerrar sessão</Button></div>
    </CardContent>
  </Card>;
}
