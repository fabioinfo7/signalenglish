import { useEffect, useState, type FormEvent } from 'react';
import { getRouteApi, useRouter } from '@tanstack/react-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Volume2, SlidersHorizontal, Check, Moon, Sun, Waves, Coffee, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { supabase } from '@/integrations/supabase/client';
import { useSpeech } from '@/hooks/use-speech';
import { validPreferences } from './profile-data';

export function Settings({ account = false }: { account?: boolean }) {
  const { profile } = getRouteApi('/_authenticated').useRouteContext();
  const [name, setName] = useState(profile.display_name);
  const [tutor, setTutor] = useState(profile.tutor_name);
  const [rate, setRate] = useState(Number(profile.speech_rate));
  const [voiceName, setVoiceName] = useState(profile.voice_name ?? '');
  const [hints, setHints] = useState(profile.show_pt_hints);
  const [feedback, setFeedback] = useState(profile.read_feedback_aloud);
  const [goal, setGoal] = useState(profile.daily_goal_min);
  const [mode, setMode] = useState(profile.mode);
  const [theme, setTheme] = useState(profile.theme);
  const voice = useSpeech(rate, voiceName);
  const queryClient = useQueryClient();
  const router = useRouter();

  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light');
  }, [theme]);

  // Migrate older saved preferences (voice name) to the stable browser voice identifier.
  useEffect(() => {
    if (!voiceName) return;
    const match = voice.voices.find(item => item.name === voiceName);
    if (match && match.voiceURI !== voiceName) setVoiceName(match.voiceURI);
  }, [voice.voices, voiceName]);

  const save = useMutation({
    mutationFn: async () => {
      if (!validPreferences(rate, goal) || !name.trim() || !tutor.trim()) {
        throw new Error('Confira o nome, o professor e a meta (5 a 120 minutos).');
      }
      const { error } = await supabase.from('profiles').update({
        display_name: name.trim(),
        tutor_name: tutor.trim(),
        speech_rate: rate,
        voice_name: voiceName || null,
        show_pt_hints: hints,
        read_feedback_aloud: feedback,
        daily_goal_min: goal,
        mode,
        theme,
      }).eq('id', profile.id);
      if (error) throw new Error('Não foi possível salvar. Confira sua conexão e tente novamente.');
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['profile', profile.id] });
      await router.invalidate();
      toast.success('Suas preferências foram salvas.');
    },
    onError: error => toast.error(error.message),
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    save.mutate();
  }

  const selectedVoiceExists = voice.voices.some(item => item.voiceURI === voiceName || item.name === voiceName);

  return <main className="settings-page">
    <div className="eyebrow"><SlidersHorizontal size={16}/> SUA EXPERIÊNCIA</div>
    <h1>{account ? 'Seu perfil' : 'Do seu jeito, no seu ritmo.'}</h1>
    <p>Ajuste os detalhes para se sentir em casa.</p>
    <form onSubmit={submit}>
      <section className="settings-card">
        <h2>Você e seu professor</h2>
        <div className="settings-fields">
          <label htmlFor="display-name">Seu nome<input id="display-name" required value={name} maxLength={80} onChange={e => setName(e.target.value)}/></label>
          <label htmlFor="tutor-name">Nome do professor<input id="tutor-name" required value={tutor} maxLength={50} onChange={e => setTutor(e.target.value)}/></label>
        </div>
        <span className="level-badge">A1 <span>Iniciante</span></span>
      </section>

      <section className="settings-card">
        <h2>Voz e compreensão</h2>
        <label htmlFor="speech-rate" className="range-label">Velocidade da fala <strong>{rate.toFixed(2)}×</strong></label>
        <input id="speech-rate" type="range" min="0.5" max="1.1" step="0.05" value={rate} onChange={e => setRate(Number(e.target.value))}/>
        <div className="range-ends"><span>Mais devagar · 0,5×</span><span>Mais rápido · 1,1×</span></div>

        <label htmlFor="voice">Escolha a voz em inglês</label>
        <select id="voice" value={voiceName} onChange={e => setVoiceName(e.target.value)}>
          <option value="">Padrão do navegador</option>
          {voice.voices.map(item => <option key={item.voiceURI} value={item.voiceURI}>
            {item.name} ({item.lang}) · {item.localService ? 'Neste dispositivo' : 'Online'}
          </option>)}
          {voiceName && !selectedVoiceExists && <option value={voiceName}>{voiceName} — não disponível agora</option>}
        </select>
        <p className="voice-translation">
          As vozes são fornecidas pelo Windows e pelo navegador. “Neste dispositivo” indica uma voz local; “Online” indica uma voz disponibilizada pelo navegador ou sistema.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" type="button" onClick={voice.refreshVoices}><RefreshCw/>Atualizar lista de vozes</Button>
          <Button variant="outline" type="button" className="large-control" onClick={() => voice.speak('Hello! I am your English teacher.', { rate, voiceName })}><Volume2/>Ouvir voz de exemplo</Button>
          <Button variant="outline" type="button" onClick={() => { setRate(0.55); voice.speak('Hello! I am your English teacher.', { rate: 0.55, voiceName }); }}>Devagar · 0,55×</Button>
          <Button variant="outline" type="button" onClick={() => { setRate(0.95); voice.speak('Hello! I am your English teacher.', { rate: 0.95, voiceName }); }}>Normal · 0,95×</Button>
        </div>
        {!voice.voices.length && voice.supported && <p className="text-sm text-muted-foreground">Carregando vozes em inglês ou nenhuma voz em inglês foi encontrada. Clique em “Atualizar lista de vozes”.</p>}
        <p className="voice-translation">A voz diz: “Olá! Eu sou seu professor de inglês.”</p>
        {!voice.supported && <p>Seu navegador não suporta voz. Recomendamos Microsoft Edge ou Google Chrome.</p>}
        <div className="switch-row">
          <div><label htmlFor="translations">Mostrar tradução das frases em inglês</label><p>As explicações em português ficam sempre visíveis.</p></div>
          <Switch id="translations" checked={hints} onCheckedChange={setHints}/>
        </div>
        <div className="switch-row">
          <div><label htmlFor="feedback">Ler feedback em voz alta</label><p>Usar uma voz em português quando houver feedback.</p></div>
          <Switch id="feedback" checked={feedback} onCheckedChange={setFeedback}/>
        </div>
      </section>

      <section className="settings-card">
        <h2>Sua rotina</h2>
        <label htmlFor="goal">Meta diária em minutos<input id="goal" type="number" min={5} max={120} required value={goal} onChange={e => setGoal(Number(e.target.value))}/></label>
        <label htmlFor="mode">Seu momento<select id="mode" value={mode} onChange={e => setMode(e.target.value)}><option value="folga">Folga</option><option value="embarcado">Embarcado</option></select></label>
        <p className="routine-note">{mode === 'embarcado' ? <Waves size={19}/> : <Coffee size={19}/>} {mode === 'embarcado' ? 'Sua preferência de rotina a bordo está registrada.' : 'Sua preferência de rotina em terra está registrada.'}</p>
      </section>

      <section className="settings-card">
        <h2>Aparência</h2>
        <div className="theme-options">
          <button type="button" className={theme === 'dark' ? 'selected' : ''} aria-pressed={theme === 'dark'} onClick={() => setTheme('dark')}><Moon size={20}/>Escuro</button>
          <button type="button" className={theme === 'light' ? 'selected' : ''} aria-pressed={theme === 'light'} onClick={() => setTheme('light')}><Sun size={20}/>Claro</button>
        </div>
      </section>
      <Button className="primary-action" type="submit" disabled={save.isPending}><Check/>{save.isPending ? 'Salvando...' : 'Salvar preferências'}</Button>
    </form>
  </main>;
}
