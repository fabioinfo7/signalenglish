import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Brand } from '@/components/brand';
import { isRecoveryHash, authError } from './auth-rules';
export function ResetPassword() {
  const [recovery, setRecovery] = useState(false); const [checked,setChecked] = useState(false); const [password,setPassword] = useState(''); const [confirmation,setConfirmation] = useState(''); const [busy,setBusy] = useState(false); const navigate=useNavigate();
  useEffect(()=>{ const hashIsRecovery = isRecoveryHash(window.location.hash); supabase.auth.getSession().then(({data})=>{setRecovery(Boolean(data.session) && (hashIsRecovery || data.session?.user.recovery_sent_at != null)); setChecked(true);}).catch(()=>{setChecked(true);toast.error('Não foi possível verificar o link. Tente novamente.');}); },[]);
  async function submit(e:FormEvent) { e.preventDefault(); if(password!==confirmation){toast.error('As senhas precisam ser iguais.');return;} setBusy(true); try {const {error}=await supabase.auth.updateUser({password}); if(error)throw error; toast.success('Senha atualizada. Você já pode continuar.');await navigate({to:'/dashboard'});}catch(error){toast.error(authError(error));}finally{setBusy(false);} }
  return <div className="setup-page"><Brand/><main className="setup-card"><h1>Uma nova senha,<br/>um novo começo.</h1>{!checked?<p role="status">Verificando seu link...</p>:!recovery?<><p>Abra o link de recuperação recebido por e-mail. Se ele expirou, solicite um novo.</p><Link to="/auth" className="button-link">Voltar para entrar</Link></>:<form onSubmit={submit}><label htmlFor="new-password">Nova senha<input id="new-password" type="password" autoComplete="new-password" minLength={6} required value={password} onChange={e=>setPassword(e.target.value)}/></label><label htmlFor="confirm-password">Confirme a nova senha<input id="confirm-password" type="password" autoComplete="new-password" minLength={6} required value={confirmation} onChange={e=>setConfirmation(e.target.value)}/></label><Button type="submit" className="primary-action" disabled={busy}>{busy?'Salvando...':'Salvar nova senha'}</Button></form>}</main></div>;
}
