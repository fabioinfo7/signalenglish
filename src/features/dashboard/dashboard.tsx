import { useQuery } from '@tanstack/react-query';
import { Link, getRouteApi } from '@tanstack/react-router';
import { ArrowUpRight, AudioLines, Award, BookOpen, BookOpenCheck, CheckCircle2, Compass, Flame, LockKeyhole, MessageCircle, Repeat2, SlidersHorizontal, Target, TrendingUp, Waves } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { supabase } from '@/integrations/supabase/client';
import { buildWeeklyProgress, getLevelProgress, getLocalDateKey } from '@/features/progress/progress';

export function Dashboard() {
  const { profile, userId } = getRouteApi('/_authenticated').useRouteContext();
  const progressQuery = useQuery({
    queryKey: ['dashboard-progress', userId],
    queryFn: async () => {
      const now = new Date();
      const weekStart = new Date(now);
      weekStart.setHours(0, 0, 0, 0);
      weekStart.setDate(weekStart.getDate() - 6);
      const [streakResult, weekResult, allSessionsResult, lessonsResult] = await Promise.all([
        supabase.from('streaks').select('current,best,last_study_date').eq('user_id', userId).maybeSingle(),
        supabase.from('study_sessions').select('started_at,minutes').eq('user_id', userId).gte('started_at', weekStart.toISOString()).order('started_at'),
        supabase.from('study_sessions').select('xp,minutes').eq('user_id', userId),
        supabase.from('lesson_progress').select('id', { count: 'exact', head: true }).eq('user_id', userId).eq('status', 'completed'),
      ]);
      if (streakResult.error || weekResult.error || allSessionsResult.error || lessonsResult.error) throw new Error('Não foi possível carregar seu progresso.');
      const weeklySessions = weekResult.data ?? [];
      const allSessions = allSessionsResult.data ?? [];
      const weekly = buildWeeklyProgress(weeklySessions, now);
      const dailyMinutes = weeklySessions.filter(session => getLocalDateKey(new Date(session.started_at)) === getLocalDateKey(now)).reduce((sum, session) => sum + session.minutes, 0);
      return {
        streak: streakResult.data ?? { current: 0, best: 0, last_study_date: null },
        weekly,
        dailyMinutes,
        totalXp: allSessions.reduce((sum, session) => sum + session.xp, 0),
        totalMinutes: allSessions.reduce((sum, session) => sum + session.minutes, 0),
        completedLessons: lessonsResult.count ?? 0,
      };
    },
  });

  const data = progressQuery.data;
  const level = getLevelProgress(data?.totalXp ?? 0);
  const dailyGoal = Math.max(1, profile.daily_goal_min);
  const dailyPercent = Math.min(100, Math.round((data?.dailyMinutes ?? 0) / dailyGoal * 100));
  const maxWeeklyMinutes = Math.max(1, ...(data?.weekly.map(day => day.minutes) ?? [0]));
  const achievements = [
    { title: 'Primeira aula', description: 'Conclua sua primeira aula.', unlocked: (data?.completedLessons ?? 0) >= 1 },
    { title: 'Uma semana', description: 'Mantenha sete dias de sequência.', unlocked: (data?.streak.current ?? 0) >= 7 },
    { title: 'Uma hora', description: 'Acumule 60 minutos de estudo.', unlocked: (data?.totalMinutes ?? 0) >= 60 },
    { title: 'Mil pontos', description: 'Alcance 1.000 pontos de experiência.', unlocked: (data?.totalXp ?? 0) >= 1000 },
  ];

  return <main>
    <div className="eyebrow"><span className="status-dot"/> SUA JORNADA, NO SEU RITMO</div>
    <div className="page-heading"><div><h1>Olá, {profile.display_name}.<br/><span className="text-muted-foreground">Um novo horizonte espera.</span></h1><p>Cada pequeno passo conta. Que bom ter você a bordo.</p></div><span className="level-badge">A1 <span>Iniciante</span></span></div>
    <section className="welcome-panel"><div><span className="eyebrow">TUDO PRONTO PARA COMEÇAR</span><h2>Sua jornada<br/>começa agora.</h2><p>As primeiras aulas A1 já estão disponíveis.<br className="hidden sm:block"/> Comece pela trilha de sobrevivência ou TI Offshore.</p><Link className="button-link" to="/aulas">Começar minhas aulas <ArrowUpRight size={18}/></Link></div><div className="welcome-compass" aria-hidden="true"><Compass size={130} strokeWidth={0.8}/><Waves size={42}/></div></section>

    <section className="mt-8 space-y-4" aria-labelledby="progress-title">
      <div className="section-heading"><h2 id="progress-title">Seu progresso</h2><span>Consistência vale mais que pressa.</span></div>
      {progressQuery.isLoading && <Card><CardContent className="p-4 text-sm text-muted-foreground">Carregando seus indicadores…</CardContent></Card>}
      {progressQuery.isError && <p role="alert" className="rounded-xl border p-4 text-sm text-muted-foreground">Não foi possível carregar os indicadores agora. Suas aulas continuam disponíveis.</p>}
      {data && <>
        <div className="grid gap-3 sm:grid-cols-3">
          <Card><CardContent className="space-y-2 p-4"><div className="flex items-center gap-2 text-orange-500"><Flame size={19}/><span className="text-sm font-medium text-foreground">Sequência atual</span></div><p className="text-3xl font-bold tabular-nums">{data.streak.current} dias</p><p className="text-xs text-muted-foreground">Melhor sequência: {data.streak.best} dias</p></CardContent></Card>
          <Card><CardContent className="space-y-2 p-4"><div className="flex items-center gap-2 text-primary"><Award size={19}/><span className="text-sm font-medium text-foreground">Experiência</span></div><p className="text-3xl font-bold tabular-nums">{data.totalXp} XP</p><p className="text-xs text-muted-foreground">Nível de jornada {level.level}</p></CardContent></Card>
          <Card><CardContent className="space-y-2 p-4"><div className="flex items-center gap-2 text-primary"><BookOpenCheck size={19}/><span className="text-sm font-medium text-foreground">Aulas concluídas</span></div><p className="text-3xl font-bold tabular-nums">{data.completedLessons}</p><p className="text-xs text-muted-foreground">{data.totalMinutes} minutos estudados no total</p></CardContent></Card>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <Card><CardContent className="space-y-3 p-4"><div className="flex items-center justify-between gap-2"><div className="flex items-center gap-2 font-semibold"><Target size={18} className="text-primary"/>Meta diária</div><span className="text-sm tabular-nums">{data.dailyMinutes}/{dailyGoal} min</span></div><Progress value={dailyPercent}/><p className="text-xs text-muted-foreground">{dailyPercent>=100?'Meta diária concluída. Excelente consistência!':'Faltam '+Math.max(0,dailyGoal-data.dailyMinutes)+' minutos para alcançar sua meta de hoje.'}</p></CardContent></Card>
          <Card><CardContent className="space-y-3 p-4"><div className="flex items-center justify-between gap-2"><div className="flex items-center gap-2 font-semibold"><TrendingUp size={18} className="text-primary"/>Próximo nível</div><span className="text-sm tabular-nums">{level.currentLevelXp}/{level.xpForNextLevel} XP</span></div><Progress value={level.progressPercent}/><p className="text-xs text-muted-foreground">Faltam {level.xpForNextLevel-level.currentLevelXp} XP para chegar ao nível {level.level+1}.</p></CardContent></Card>
        </div>
        <Card><CardContent className="space-y-4 p-4"><div className="flex items-center justify-between"><h3 className="font-semibold">Últimos sete dias</h3><span className="text-xs text-muted-foreground">{data.weekly.reduce((sum,day)=>sum+day.minutes,0)} minutos</span></div><div className="flex h-28 items-end gap-2" role="img" aria-label="Minutos estudados por dia na última semana">{data.weekly.map(day=><div key={day.key} className="flex h-full flex-1 flex-col items-center justify-end gap-2"><div className="flex h-20 w-full items-end overflow-hidden rounded-md bg-muted"><div className="w-full rounded-md bg-primary" style={{height:day.minutes?Math.max(6,day.minutes/maxWeeklyMinutes*80)+'px':'0px'}}/></div><span className="text-[10px] text-muted-foreground">{day.label}</span></div>)}</div></CardContent></Card>
        <div className="grid grid-cols-2 gap-3">{achievements.map(item=><div key={item.title} className="flex items-center gap-3 rounded-xl border p-3"><span className={item.unlocked?'text-primary':'text-muted-foreground'}>{item.unlocked?<CheckCircle2 size={21}/>:<LockKeyhole size={20}/>}</span><div className="min-w-0"><p className="text-sm font-semibold">{item.title}</p><p className="text-xs text-muted-foreground">{item.description}</p></div></div>)}</div>
      </>}
    </section>

    <div className="section-heading mt-8"><h2>Explore seu espaço</h2><span>Uma palavra de cada vez.</span></div>
    <div className="feature-grid">{[{to:'/aulas',icon:BookOpen,title:'Suas aulas',text:'Inglês para a vida e para o trabalho.'},{to:'/treinar',icon:AudioLines,title:'Hora de treinar',text:'Ouça, fale e ganhe confiança.'},{to:'/revisao',icon:Repeat2,title:'Revisão no seu ritmo',text:'Fixe o que você aprendeu.'},{to:'/professor',icon:MessageCircle,title:'Seu professor, '+profile.tutor_name,text:'Um companheiro para sua jornada.'}].map(item => <Link key={item.to} to={item.to} className="feature-card"><item.icon size={25}/><span className="coming-label">{['/aulas','/treinar','/revisao','/professor'].includes(item.to)?'DISPONÍVEL':'EM BREVE'}</span><h3>{item.title}</h3><p>{item.text}</p><ArrowUpRight className="feature-arrow" size={18}/></Link>)}</div>
    <div className="personal-note"><SlidersHorizontal size={23}/><div><strong>Feito para sua rotina</strong><p>Meta de {profile.daily_goal_min} minutos · Modo {profile.mode === 'embarcado' ? 'Embarcado' : 'Folga'} · Traduções {profile.show_pt_hints ? 'ativadas' : 'ocultas'}</p></div><Link to="/configuracoes">Ajustar <ArrowUpRight size={16}/></Link></div>
  </main>;
}
