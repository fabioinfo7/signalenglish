import { createFileRoute, getRouteApi } from '@tanstack/react-router';
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AudioLines, Headphones, Mic, Volume2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { ExerciseRunner } from '@/features/exercises/exercise-runner';
import { buildExercisesFromLesson, buildFallbackExercises } from '@/features/exercises/exercise-data';
import { supabase } from '@/integrations/supabase/client';
import { pageHead } from '@/lib/page-head';

export const Route = createFileRoute('/_authenticated/treinar')({ head: () => pageHead('Hora de treinar'), component: Page });

function Page() {
  const { userId, profile } = getRouteApi('/_authenticated').useRouteContext();
  const lessonsQuery = useQuery({
    queryKey: ['exercise-source-lessons'],
    queryFn: async () => {
      const { data, error } = await supabase.from('lessons').select('id,title_pt,content').order('order_index').limit(1);
      if (error) throw new Error('Não foi possível carregar o conteúdo das aulas.');
      return data;
    },
  });
  const lesson = lessonsQuery.data?.[0];
  const exercises = useMemo(() => lesson ? buildExercisesFromLesson(lesson.content) : buildFallbackExercises(), [lesson]);
  return <main className="mx-auto max-w-3xl space-y-5 p-4 pb-24">
    <div className="text-xs font-semibold tracking-widest text-primary">FASE 4 · COMPREENSÃO AUDITIVA</div>
    <h1 className="text-3xl font-bold">Hora de treinar</h1>
    <p className="text-muted-foreground">Pratique ouvir, entender e responder em inglês. Todas as instruções e correções são em português.</p>
    {lessonsQuery.isLoading && <Card><CardContent className="p-4 text-sm text-muted-foreground">Carregando exercícios das suas aulas…</CardContent></Card>}
    {lessonsQuery.isError && <p role="alert" className="rounded-xl bg-muted p-3 text-sm">Não foi possível carregar a aula agora. Vamos usar exercícios de exemplo para você continuar.</p>}
    <div className="grid grid-cols-3 gap-2 text-center text-xs text-muted-foreground">
      <div className="rounded-xl border p-3"><Headphones className="mx-auto mb-1"/>Escuta</div>
      <div className="rounded-xl border p-3"><Mic className="mx-auto mb-1"/>Pronúncia</div>
      <div className="rounded-xl border p-3"><Volume2 className="mx-auto mb-1"/>Sotaques</div>
    </div>
    {!lessonsQuery.isLoading && <ExerciseRunner exercises={exercises} userId={userId} lessonId={lesson?.id} speechRate={Number(profile.speech_rate)} voiceName={profile.voice_name??''} showTranslation={profile.show_pt_hints}/>}
    <p className="text-xs text-muted-foreground">O áudio é gerado pelas vozes instaladas no seu navegador. Para reconhecimento de fala, recomendamos Chrome ou Edge com o microfone liberado.</p>
  </main>;
}
