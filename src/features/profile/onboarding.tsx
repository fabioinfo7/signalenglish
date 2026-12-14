import { useState } from 'react';
import { getRouteApi, useNavigate } from '@tanstack/react-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowRight, Check, Compass, Mic, Volume2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Brand } from '@/components/brand';
import { Button } from '@/components/ui/button';
import { useBrowserVoice } from '@/hooks/use-browser-voice';
export function Onboarding() {
  const { profile } = getRouteApi('/_authenticated').useRouteContext();
  const [step, setStep] = useState(1);
  const [name, setName] = useState(profile.display_name);
  const [tutor, setTutor] = useState(profile.tutor_name);
  const voice = useBrowserVoice(); const navigate = useNavigate(); const queryClient = useQueryClient();
  const save = useMutation({ mutationFn: async () => {
    const { error } = await supabase.from('profiles').update({ display_name: name.trim(), tutor_name: tutor.trim(), onboarding_completed: true }).eq('id', profile.id);
    if (error) throw error;
  }, onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ['profile', profile.id] }); await navigate({ to: '/dashboard' }); }, onError: () => toast.error('Não foi possível salvar. Tente novamente.') });
  return <div className="setup-page"><Brand/><main className="setup-card"><div className="step-label">VAMOS PREPARAR SUA JORNADA <span>{step} de 3</span></div><div className="step-track">{[1,2,3].map(s => <span key={s} className={s <= step ? 'active' : ''}/>)}</div><Compass className="text-primary" size={34}/><h1>{step === 1 ? 'Como podemos chamar você?' : step === 2 ? 'Conheça seu professor' : 'Vamos testar sua voz?'}</h1><p>{step === 1 ? 'Seu primeiro passo começa com uma apresentação.' : step === 2 ? 'Escolha um nome que faça você se sentir à vontade.' : 'Vamos conferir o áudio e o microfone do seu navegador.'}</p>
  {step === 1 && <label>Seu nome<input autoComplete="given-name" value={name} onChange={e => setName(e.target.value)} placeholder="Como você gosta de ser chamado" maxLength={80}/></label>}
  {step === 2 && <><div className="tutor-options">{['Sam','Captain Alex','Emma'].map(t => <button key={t} className={tutor === t ? 'selected' : ''} onClick={() => setTutor(t)}><span className="avatar">{t.slice(0,1)}</span><strong>{t}</strong>{tutor === t && <Check size={18}/>}</button>)}</div><label>Ou escolha outro nome<input value={tutor} onChange={e => setTutor(e.target.value)} maxLength={50}/></label><small>O professor será ativado em uma próxima fase.</small></>}
  {step === 3 && <div className="voice-test"><p className="sample-text">Hello! I am your English teacher.<span>Olá! Eu sou seu professor de inglês.</span></p><Button variant="outline" className="large-control" onClick={() => voice.speak()}><Volume2/>Testar voz do professor</Button><p>Diga “hello” (olá) para testar o microfone.</p><Button variant="outline" className="large-control" disabled={voice.listening} onClick={voice.testMicrophone}><Mic/>{voice.listening ? 'Ouvindo...' : 'Testar meu microfone'}</Button>{voice.transcript && <p role="status">Microfone funcionando. Ouvimos: “{voice.transcript}”.</p>}{(!voice.supported || !voice.microphoneSupported) && <p role="status">Alguns recursos de voz não estão disponíveis. Recomendamos Chrome ou Edge. Você pode continuar sem fazer o teste.</p>}<small>O teste usa os recursos do navegador. Nenhum áudio é salvo pela SignalEnglish.</small></div>}
  <div className="setup-actions">{step > 1 && <Button variant="ghost" onClick={() => setStep(step-1)}>Voltar</Button>}<Button className="large-control" disabled={save.isPending || (step === 1 && !name.trim()) || (step === 2 && !tutor.trim())} onClick={() => step < 3 ? setStep(step+1) : save.mutate()}>{save.isPending ? 'Salvando...' : step === 3 ? 'Concluir e começar' : 'Continuar'}<ArrowRight/></Button></div></main><p className="setup-foot">Sem pressa. Estamos com você em cada passo.</p></div>;
}
