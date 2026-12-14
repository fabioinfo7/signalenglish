import { useState, type FormEvent } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, CheckCircle2, Compass, Waves, Radio, ChevronRight, Sun, Moon } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Brand } from '@/components/brand';
import { useTheme } from '@/hooks/use-theme';
import { authError } from './auth-rules';

export function AuthForm() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const { light, toggle } = useTheme();
  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true);
    try {
      if (mode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        if (error) throw error;
        setSent(true);
      } else if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
        if (error) throw error;
        setSent(true);
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await navigate({ to: '/dashboard' });
      }
    } catch (error) { toast.error(authError(error)); } finally { setBusy(false); }
  }
  function changeMode(next: typeof mode) { setMode(next); setSent(false); }
  return <div className="auth-page">
    <header className="public-header"><Brand /><div className="header-end"><span className="header-note">Pequenos passos. Novos horizontes.</span><button className="icon-button" aria-label={light ? 'Ativar tema escuro' : 'Ativar tema claro'} onClick={toggle}>{light ? <Moon size={19} /> : <Sun size={19} />}</button></div></header>
    <main className="auth-main">
      <section className="auth-intro"><div className="eyebrow"><span className="status-dot" /> INGLÊS PARA A VIDA. E PARA O MAR.</div><h1>Seu próximo<br />horizonte começa<br /><span className="text-primary">com uma palavra.</span></h1><p>Do primeiro “hello” ao seu dia a dia a bordo.<br className="hidden md:block" /> Aprenda inglês no seu ritmo, com confiança<br className="hidden md:block" /> e um professor que caminha com você.</p>
      <div className="journey-visual" aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit orbit-three" /><div className="journey-line" /><span className="journey-node node-start"><Compass size={23}/></span><span className="journey-node node-mid"><Waves size={23}/></span><span className="journey-node node-end"><Radio size={28}/></span><div className="visual-caption"><span>SEU PONTO DE PARTIDA</span><strong>A1 <ChevronRight size={14}/> Um mundo de possibilidades</strong></div></div>
      <div className="intro-benefits"><span><CheckCircle2 size={17}/> Feito para iniciantes</span><span><CheckCircle2 size={17}/> No seu ritmo</span><span><CheckCircle2 size={17}/> Foco em TI offshore</span></div></section>
      <section className="auth-card" aria-label="Acesso à SignalEnglish"><div className="card-compass"><Compass size={26}/></div><h2>{mode === 'forgot' ? 'Vamos recuperar seu acesso' : mode === 'signup' ? 'Sua jornada começa aqui' : 'Bom ter você por aqui'}</h2><p className="card-subtitle">{mode === 'forgot' ? 'Enviaremos um link para criar uma nova senha.' : mode === 'signup' ? 'Crie sua conta e prepare seu primeiro passo.' : 'Entre na sua conta e siga no seu ritmo.'}</p>
      {mode !== 'forgot' && <div className="auth-tabs"><button aria-pressed={mode === 'login'} onClick={() => changeMode('login')}>Entrar</button><button aria-pressed={mode === 'signup'} onClick={() => changeMode('signup')}>Criar conta</button></div>}
      {sent ? <div className="sent-state" role="status"><CheckCircle2 size={36}/><h3>Confira seu e-mail</h3><p>{mode === 'signup' ? 'Confirme seu cadastro pelo link enviado antes de entrar.' : 'Se houver uma conta com esse e-mail, você receberá um link para redefinir a senha.'} Confira também a pasta de spam.</p><Button variant="outline" onClick={() => changeMode('login')}>Voltar para entrar</Button></div> : <form onSubmit={submit}>
      <label htmlFor="email">Seu e-mail</label><div className="input-icon"><Mail size={18}/><input id="email" type="email" autoComplete="email" placeholder="voce@exemplo.com" required value={email} onChange={e => setEmail(e.target.value)}/></div>
      {mode !== 'forgot' && <><div className="password-label"><label htmlFor="password">Sua senha</label>{mode === 'login' && <button type="button" onClick={() => changeMode('forgot')}>Esqueci minha senha</button>}</div><div className="input-icon"><LockKeyhole size={18}/><input id="password" type={visible ? 'text' : 'password'} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength={6} required placeholder={mode === 'signup' ? 'Pelo menos 6 caracteres' : 'Digite sua senha'} value={password} onChange={e => setPassword(e.target.value)}/><button type="button" aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'} onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={18}/> : <Eye size={18}/>}</button></div></>}
      <Button type="submit" className="primary-action" disabled={busy}>{busy ? 'Aguarde...' : mode === 'signup' ? 'Criar minha conta' : mode === 'forgot' ? 'Enviar link de recuperação' : 'Entrar e continuar'}<ArrowRight size={18}/></Button>
      {mode === 'forgot' && <button type="button" className="back-link" onClick={() => changeMode('login')}>Voltar para entrar</button>}
      </form>}
      <div className="secure-note"><ShieldCheck size={17}/><span>Seu espaço é seguro. Seu progresso é só seu.</span></div>
      <div className="encouragement"><span>UMA PALAVRA DE CADA VEZ</span><p>Você não precisa saber inglês para começar.<br/>Só precisa dar o primeiro passo.</p></div>
      </section>
    </main><footer className="public-footer"><span>© SignalEnglish · Feito para a sua jornada</span><span><Waves size={16}/> Em terra ou a bordo, estamos juntos.</span></footer>
  </div>;
}
