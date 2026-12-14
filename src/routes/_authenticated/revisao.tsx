import { useEffect, useMemo, useState } from 'react';
import { createFileRoute, getRouteApi } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BookOpenCheck, CheckCircle2, Clock3, RotateCcw, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';
import { scheduleNextReview, type ReviewRating } from '@/features/review/srs';
import { recordStudyStreak } from '@/features/progress/progress';
import { pageHead } from '@/lib/page-head';

type SrsCard = Tables<'srs_cards'>;
const BATCH_SIZE = 50;

export const Route = createFileRoute('/_authenticated/revisao')({
  head: () => pageHead('Sua revisão'),
  component: Page,
});

function Page() {
  const { userId } = getRouteApi('/_authenticated').useRouteContext();
  const queryClient = useQueryClient();
  const [reviewedIds, setReviewedIds] = useState<string[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [saving, setSaving] = useState(false);

  const cardsQuery = useQuery({
    queryKey: ['review-due-cards', userId],
    queryFn: async () => {
      const { data, error } = await supabase.from('srs_cards')
        .select('*').eq('user_id', userId)
        .lte('due_at', new Date().toISOString())
        .order('due_at', { ascending: true }).limit(BATCH_SIZE);
      if (error) throw new Error('Não foi possível carregar seus cartões vencidos.');
      return data as SrsCard[];
    },
  });

  const statsQuery = useQuery({
    queryKey: ['review-card-stats', userId],
    queryFn: async () => {
      const now = new Date().toISOString();
      const [totalResult, dueResult, upcomingResult] = await Promise.all([
        supabase.from('srs_cards').select('id', { count: 'exact', head: true }).eq('user_id', userId),
        supabase.from('srs_cards').select('id', { count: 'exact', head: true }).eq('user_id', userId).lte('due_at', now),
        supabase.from('srs_cards').select('id', { count: 'exact', head: true }).eq('user_id', userId).gt('due_at', now),
      ]);
      if (totalResult.error || dueResult.error || upcomingResult.error) {
        throw new Error('Não foi possível carregar o resumo da revisão.');
      }
      return { total: totalResult.count ?? 0, due: dueResult.count ?? 0, upcoming: upcomingResult.count ?? 0 };
    },
  });

  const cards = cardsQuery.data ?? [];
  const current = useMemo(() => cards.find(card => !reviewedIds.includes(card.id)), [cards, reviewedIds]);
  const completedInBatch = reviewedIds.length;
  const progress = cards.length ? Math.round(completedInBatch / cards.length * 100) : 0;

  useEffect(() => {
    setRevealed(false);
  }, [current?.id]);

  async function rateCard(rating: ReviewRating) {
    if (!current || saving) return;
    setSaving(true);
    const schedule = scheduleNextReview(current, rating);
    const { error } = await supabase.from('srs_cards')
      .update(schedule).eq('id', current.id).eq('user_id', userId);
    if (error) {
      toast.error('Não foi possível salvar sua avaliação. Tente novamente.');
      setSaving(false);
      return;
    }
    const nextReviewedIds = [...reviewedIds, current.id];
    setReviewedIds(nextReviewedIds);
    setRevealed(false);
    if (nextReviewedIds.length === cards.length) {
      const { error: sessionError } = await supabase.from('study_sessions').insert({
        user_id: userId,
        kind: 'review',
        minutes: Math.max(1, Math.ceil(nextReviewedIds.length / 10)),
        xp: nextReviewedIds.length,
      });
      if (sessionError) toast.error('Revisão concluída, mas não foi possível registrar seus pontos.');
      else {
        try { await recordStudyStreak(userId); }
        catch { toast.error('Revisão concluída, mas não foi possível atualizar sua sequência.'); }
      }
    }
    setSaving(false);
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['review-card-stats', userId] }),
      queryClient.invalidateQueries({ queryKey: ['lesson-due-cards', userId] }),
    ]);
  }

  async function loadNextBatch() {
    setReviewedIds([]);
    setRevealed(false);
    await queryClient.invalidateQueries({ queryKey: ['review-due-cards', userId] });
    await queryClient.invalidateQueries({ queryKey: ['review-card-stats', userId] });
  }

  if (cardsQuery.isLoading || statsQuery.isLoading) {
    return <main className="mx-auto max-w-3xl p-4"><Card><CardContent className="p-6 text-sm text-muted-foreground">Carregando seus cartões de revisão…</CardContent></Card></main>;
  }

  if (cardsQuery.isError || statsQuery.isError) {
    return <main className="mx-auto max-w-3xl space-y-4 p-4"><h1 className="text-3xl font-bold">Sua revisão</h1><Card><CardContent className="space-y-3 p-6"><p role="alert" className="text-sm text-destructive">Não foi possível carregar a revisão agora.</p><Button variant="outline" onClick={() => { void cardsQuery.refetch(); void statsQuery.refetch(); }}>Tentar novamente</Button></CardContent></Card></main>;
  }

  const stats = statsQuery.data ?? { total: 0, due: 0, upcoming: 0 };
  const batchFinished = cards.length > 0 && !current && stats.due > 0;

  return <main className="mx-auto max-w-3xl space-y-5 p-4 pb-24">
    <header className="space-y-2">
      <div className="text-xs font-semibold tracking-widest text-primary">MEMÓRIA DE LONGO PRAZO</div>
      <h1 className="text-3xl font-bold">Sua revisão</h1>
      <p className="text-muted-foreground">Revise no momento certo para fortalecer sua memória do inglês.</p>
    </header>

    <div className="grid grid-cols-3 gap-2">
      <Card><CardContent className="p-3"><p className="text-xs text-muted-foreground">Cartões</p><p className="text-2xl font-bold tabular-nums">{stats.total}</p></CardContent></Card>
      <Card><CardContent className="p-3"><p className="text-xs text-muted-foreground">Vencidos</p><p className="text-2xl font-bold tabular-nums">{stats.due}</p></CardContent></Card>
      <Card><CardContent className="p-3"><p className="text-xs text-muted-foreground">Futuros</p><p className="text-2xl font-bold tabular-nums">{stats.upcoming}</p></CardContent></Card>
    </div>

    {current && <>
      <div className="flex items-center justify-between gap-3 text-sm"><span className="font-medium">Lote de até {BATCH_SIZE} cartões</span><span className="text-muted-foreground tabular-nums">{completedInBatch}/{cards.length}</span></div>
      <Progress value={progress}/>
      <Card className="overflow-hidden">
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div className="flex items-center gap-2 text-primary"><BookOpenCheck size={18}/><span className="text-xs font-semibold tracking-wider">CARTÃO DE REVISÃO</span></div>
          <span className="flex items-center gap-1 text-xs text-muted-foreground"><Clock3 size={14}/>Vencido</span>
        </CardHeader>
        <CardContent className="space-y-5 pb-6">
          <div className="min-h-28 space-y-3 rounded-xl bg-muted p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Frente · tente lembrar</p>
            <p className="text-2xl font-semibold leading-relaxed">{current.front}</p>
            {revealed && <div className="border-t border-border pt-4"><p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Resposta</p><p className="text-lg leading-relaxed">{current.back}</p></div>}
          </div>
          {!revealed ? <Button className="w-full" size="lg" onClick={() => setRevealed(true)}>Mostrar resposta</Button> : <>
            <p className="text-sm text-muted-foreground">Como foi lembrar desta expressão?</p>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="destructive" onClick={() => void rateCard('again')} disabled={saving}><RotateCcw className="mr-2" size={16}/>De novo<span className="ml-auto text-xs opacity-80">10 min</span></Button>
              <Button variant="outline" onClick={() => void rateCard('hard')} disabled={saving}>Difícil<span className="ml-auto text-xs text-muted-foreground">1+ dia</span></Button>
              <Button variant="secondary" onClick={() => void rateCard('good')} disabled={saving}>Bom<span className="ml-auto text-xs text-muted-foreground">1–6 dias</span></Button>
              <Button onClick={() => void rateCard('easy')} disabled={saving}><Sparkles className="mr-2" size={16}/>Fácil<span className="ml-auto text-xs opacity-80">4+ dias</span></Button>
            </div>
          </>}
          {saving && <p className="text-center text-xs text-muted-foreground">Salvando sua avaliação…</p>}
        </CardContent>
      </Card>
    </>}

    {batchFinished && <Card><CardContent className="space-y-3 p-6 text-center"><CheckCircle2 className="mx-auto text-primary" size={34}/><h2 className="text-xl font-semibold">Lote concluído!</h2><p className="text-sm text-muted-foreground">Você revisou {completedInBatch} cartões. Há mais cartões vencidos para continuar.</p><Button className="w-full" onClick={() => void loadNextBatch()}>Carregar próxima rodada</Button></CardContent></Card>}

    {!current && !batchFinished && stats.due === 0 && <Card><CardContent className="space-y-3 p-6 text-center"><CheckCircle2 className="mx-auto text-primary" size={38}/><h2 className="text-xl font-semibold">Tudo em dia!</h2><p className="text-sm text-muted-foreground">Você não tem cartões vencidos. Volte quando houver novas revisões.</p><p className="text-sm">Seus próximos cartões estão programados para depois.</p><Button variant="outline" onClick={() => void loadNextBatch()}>Atualizar cartões</Button></CardContent></Card>}
    <p className="text-xs text-muted-foreground">O intervalo é calculado conforme sua lembrança: erros voltam em 10 minutos; acertos aumentam gradualmente o tempo até a próxima revisão.</p>
  </main>;
}
