import { Link, getRouteApi, useNavigate, useRouterState } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { BookOpen, Home, AudioLines, Repeat2, MessageCircle, UserRound, LogOut, Settings, Waves } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Brand } from './brand';
import { useEffect } from 'react';
import type { ReactNode } from 'react';
const navigation = [{ to: '/dashboard', label: 'Início', icon: Home }, { to: '/aulas', label: 'Aulas', icon: BookOpen }, { to: '/treinar', label: 'Treinar', icon: AudioLines }, { to: '/revisao', label: 'Revisão', icon: Repeat2 }, { to: '/professor', label: 'Professor', icon: MessageCircle }, { to: '/perfil', label: 'Perfil', icon: UserRound }] satisfies { to: '/dashboard' | '/aulas' | '/treinar' | '/revisao' | '/professor' | '/perfil'; label: string; icon: typeof Home }[];
export function AppShell({ children }: { children: ReactNode }) {
  const { profile } = getRouteApi('/_authenticated').useRouteContext();
  const path = useRouterState({ select: s => s.location.pathname });
  const queryClient = useQueryClient(); const navigate = useNavigate();
  async function signOut() { try { await queryClient.cancelQueries(); queryClient.clear(); const { error } = await supabase.auth.signOut(); if (error) throw error; await navigate({ to: '/auth', replace: true }); } catch { toast.error('Não foi possível sair. Tente novamente.'); } }
  useEffect(() => { document.documentElement.classList.toggle('light', profile.theme === 'light'); }, [profile.theme]);
  if (path === '/onboarding') return children;
  return <div className="app-page"><a className="skip-link" href="#main-content">Pular para o conteúdo</a><header className="app-header"><Link to="/dashboard" aria-label="SignalEnglish início"><Brand/></Link><div className="header-end"><span className="mode-badge"><Waves size={15}/>{profile.mode === 'embarcado' ? 'Embarcado' : 'Em folga'}</span><Link to="/configuracoes" className="icon-button" aria-label="Configurações"><Settings size={20}/></Link><button className="icon-button" aria-label="Sair da conta" onClick={signOut}><LogOut size={19}/></button><Link to="/perfil" className="avatar" aria-label="Meu perfil">{profile.display_name.slice(0,1).toUpperCase() || 'A'}</Link></div></header><div id="main-content" className="app-content" tabIndex={-1}>{children}</div><nav className="bottom-nav" aria-label="Menu principal">{navigation.map(({to,label,icon: Icon}) => <Link key={to} to={to} className={path === to ? 'active' : ''} aria-current={path === to ? 'page' : undefined}><Icon size={21}/><span>{label}</span></Link>)}</nav></div>;
}
