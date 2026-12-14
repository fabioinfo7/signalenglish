import { createFileRoute, useNavigate, getRouteApi } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { BookOpen, CheckCircle2, LockKeyhole, Play, SkipForward, Waves } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { LessonPlayer } from '@/features/lessons/lesson-player';
import { lessonIsPassedOrSkipped } from '@/features/lessons/lesson-types';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';
import { pageHead } from '@/lib/page-head';

export const Route = createFileRoute('/_authenticated/aulas')({
  validateSearch: (search: Record<string, unknown>) => ({ licao: typeof search['licao'] === 'string' ? search['licao'] : undefined }),
  head: () => pageHead('Suas aulas'),
  component: Page,
});
type Unit = Tables<'units'>;
type Lesson = Tables<'lessons'>;
type Progress = Tables<'lesson_progress'>;
const trackOrder = (track:string) => track==='survival'?0:track==='it_offshore'?1:2;

function Page() {
  const { userId, profile } = getRouteApi('/_authenticated').useRouteContext();
  const { licao } = Route.useSearch();
  const navigate = useNavigate({ from:'/aulas' });
  const queryClient = useQueryClient();
  const [skipping,setSkipping]=useState(false);
  const unitsQuery=useQuery({queryKey:['lesson-units'],queryFn:async()=>{const {data,error}=await supabase.from('units').select('*');if(error)throw new Error('Não foi possível carregar as unidades.');return data;}});
  const lessonsQuery=useQuery({queryKey:['lesson-list'],queryFn:async()=>{const {data,error}=await supabase.from('lessons').select('*');if(error)throw new Error('Não foi possível carregar as aulas.');return data;}});
  const progressQuery=useQuery({queryKey:['lesson-progress',userId],queryFn:async()=>{const {data,error}=await supabase.from('lesson_progress').select('*').eq('user_id',userId);if(error)throw new Error('Não foi possível carregar seu progresso.');return data;}});
  const loading=unitsQuery.isLoading||lessonsQuery.isLoading||progressQuery.isLoading;
  const error=unitsQuery.error||lessonsQuery.error||progressQuery.error;
  const units=(unitsQuery.data??[]).toSorted((a,b)=>trackOrder(a.track)-trackOrder(b.track)||a.order_index-b.order_index);
  const lessons=lessonsQuery.data??[];const progress=progressQuery.data??[];
  const orderedLessons=units.flatMap(unit=>lessons.filter(item=>item.unit_id===unit.id).toSorted((a,b)=>a.order_index-b.order_index));
  const progressFor=(id:string)=>progress.find(item=>item.lesson_id===id);
  const isUnlocked=(index:number)=>index===0||orderedLessons.slice(0,index).every((item)=>{const status=progressFor(item.id);return lessonIsPassedOrSkipped(status?.status,status?.score);});
  const selected=lessons.find(item=>item.id===licao);
  const selectedIndex=selected?orderedLessons.findIndex(item=>item.id===selected.id):-1;
  const canOpen=selectedIndex>=0&&isUnlocked(selectedIndex);
  async function skipNext() {
    const nextIndex=orderedLessons.findIndex((_,index)=>!isUnlocked(index));
    const next=orderedLessons[nextIndex];
    if(!next)return;
    const confirmed=window.confirm('Esta aula ficará marcada como pulada e não terá nota. Deseja liberar a próxima aula mesmo assim?');
    if(!confirmed)return;
    setSkipping(true);
    const {error:saveError}=await supabase.from('lesson_progress').upsert({user_id:userId,lesson_id:next.id,status:'skipped',completed_at:new Date().toISOString()},{onConflict:'user_id,lesson_id'});
    setSkipping(false);
    if(saveError){toast.error('Não foi possível registrar o salto. Tente novamente.');return;}
    await queryClient.invalidateQueries({queryKey:['lesson-progress',userId]});
    toast.success('Aula pulada. A próxima etapa foi liberada.');
  }
  if(licao&&selected&&canOpen)return <LessonPlayer lesson={selected} userId={userId} speechRate={Number(profile.speech_rate)} voiceName={profile.voice_name??''} showTranslation={profile.show_pt_hints} readFeedbackAloud={profile.read_feedback_aloud} onBack={()=>void navigate({search:{licao:undefined}})} onCompleted={()=>{void queryClient.invalidateQueries({queryKey:['lesson-progress',userId]});void navigate({search:{licao:undefined}});}}/>;
  if(loading)return <main className="mx-auto max-w-4xl p-5"><p className="text-muted-foreground">Carregando suas aulas...</p></main>;
  if(error)return <main className="mx-auto max-w-4xl p-5 space-y-3"><h1 className="text-2xl font-bold">Não conseguimos abrir suas aulas</h1><p className="text-muted-foreground">{error.message}</p><Button onClick={()=>{void unitsQuery.refetch();void lessonsQuery.refetch();void progressQuery.refetch();}}>Tentar novamente</Button></main>;
  if(!lessons.length)return <main className="mx-auto max-w-4xl space-y-5 p-5"><div className="eyebrow">TRILHAS DE INGLÊS</div><h1 className="text-3xl font-bold">Suas aulas</h1><p className="text-muted-foreground">O currículo inicial está preparado, mas ainda não foi carregado no banco.</p><section className="rounded-2xl border border-border bg-card p-5 space-y-2"><h2 className="font-semibold">Carregar o currículo inicial</h2><p className="text-sm text-muted-foreground">No repositório, abra <code>supabase/seed.sql</code>, copie o conteúdo e execute no SQL Editor do seu projeto Supabase. Depois volte aqui e atualize a página.</p><Button variant="outline" onClick={()=>void lessonsQuery.refetch()}>Atualizar aulas</Button></section></main>;
  const firstLocked=orderedLessons.findIndex((_,index)=>!isUnlocked(index));
  const completed=progress.filter(item=>item.status==='completed'&&(item.score??0)>=70).length;
  return <main className="mx-auto max-w-4xl space-y-6 pb-28"><header className="space-y-2"><div className="eyebrow"><Waves size={15}/> CURRÍCULO A1</div><h1 className="text-3xl font-bold">Suas aulas</h1><p className="text-muted-foreground">Inglês para a vida e para o trabalho offshore. Uma etapa de cada vez.</p><div className="rounded-xl bg-muted p-4"><div className="flex justify-between text-sm"><span>Seu progresso</span><strong>{completed} de {lessons.length} aulas concluídas</strong></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-background"><div className="h-full rounded-full bg-primary" style={{width:(completed/lessons.length*100)+'%'}}/></div></div></header>
    {units.map(unit=>{const unitLessons=orderedLessons.filter(item=>item.unit_id===unit.id);if(!unitLessons.length)return null;return <section key={unit.id} className="space-y-3"><div><p className="text-xs font-semibold tracking-widest text-primary">{unit.track==='it_offshore'?'TRILHA TI OFFSHORE':unit.track==='survival'?'TRILHA SOBREVIVÊNCIA':'INGLÊS GERAL'} · UNIDADE {unit.order_index}</p><h2 className="text-xl font-semibold">{unit.title_pt}</h2><p className="text-sm text-muted-foreground">{unit.description_pt}</p></div><div className="grid gap-3 sm:grid-cols-2">{unitLessons.map(lesson=>{const index=orderedLessons.findIndex(item=>item.id===lesson.id);const unlocked=isUnlocked(index);const itemProgress=progressFor(lesson.id);const done=itemProgress?.status==='completed'&&(itemProgress.score??0)>=70;return <article key={lesson.id} className="rounded-2xl border border-border bg-card p-4 space-y-3"><div className="flex items-start justify-between gap-2"><span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">{done?<CheckCircle2/>:unlocked?<BookOpen/>:<LockKeyhole/>}</span><span className="text-xs text-muted-foreground">{lesson.est_minutes} min</span></div><div><h3 className="font-semibold">{lesson.title_pt}</h3><p className="text-sm text-muted-foreground">{lesson.title}</p></div>{done&&<p className="text-xs text-primary">Concluída · Nota {Math.round(itemProgress?.score??0)}/100</p>}{itemProgress?.status==='skipped'&&<p className="text-xs text-amber-500">Aula pulada</p>}<Button className="w-full" variant={unlocked?'default':'outline'} disabled={!unlocked} onClick={()=>void navigate({search:{licao:lesson.id}})}>{done?'Revisar aula':unlocked?<><Play/>Começar aula</>:'Bloqueada'}</Button></article>;})}</div></section>;})}
    {firstLocked>=0&&<section className="rounded-2xl border border-border bg-muted p-4 space-y-2"><div className="flex items-center gap-2"><LockKeyhole size={18}/><strong>Quer avançar sem concluir a próxima aula?</strong></div><p className="text-sm text-muted-foreground">Você pode pular uma aula, mas perderá a nota dela. A próxima será liberada.</p><Button variant="outline" disabled={skipping} onClick={()=>void skipNext()}><SkipForward/>{skipping?'Registrando...':'Pular com aviso'}</Button></section>}
  </main>;
}
