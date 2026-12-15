import { useEffect, useState, type FormEvent } from 'react';
import { createFileRoute, getRouteApi } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Bot, MessageCircle, Plus, Send, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import type { Json, Tables } from '@/integrations/supabase/types';
import { isTutorScenario, parseTutorReply, TUTOR_SCENARIOS, type TutorScenario } from '@/features/tutor/tutor-utils';
import { pageHead } from '@/lib/page-head';

type Conversation = Tables<'conversations'>;
type ChatMessage = Tables<'messages'>;
const EMPTY_CONVERSATIONS: Conversation[] = [];

async function tutorErrorMessage(error: unknown): Promise<string> {
  if (typeof error === 'object' && error !== null && 'context' in error) {
    const context = error.context;
    if (context instanceof Response) {
      if (context.status === 404) return 'A função do professor não está publicada no Lovable Cloud (erro 404).';
      if (context.status === 401 || context.status === 403) return 'Sua sessão não foi aceita pelo professor. Atualize a página e entre novamente.';
      if (context.status === 402) return 'O serviço de IA está sem créditos disponíveis no momento.';
      if (context.status === 429) return 'O serviço de IA está recebendo muitas solicitações. Aguarde um pouco e tente novamente.';
      if (context.status === 503) return 'A IA não está configurada no Lovable Cloud. Verifique a publicação da função e o serviço de IA gerenciado.';
      if (context.status >= 500) return `O serviço do professor apresentou uma falha (${context.status}). A mensagem foi preservada para nova tentativa.`;
    }
  }
  if (error instanceof TypeError) return 'Falha de conexão ao chamar o professor. Verifique sua internet e tente novamente.';
  return 'Não foi possível obter a resposta do professor. Sua mensagem foi preservada para nova tentativa.';
}

function correctionFor(message: ChatMessage) {
  return parseTutorReply({ reply: 'ok', correction: message.correction })?.correction ?? null;
}

export const Route = createFileRoute('/_authenticated/professor')({
  head: () => pageHead('Seu professor'),
  component: Page,
});

function Page() {
  const { userId, profile } = getRouteApi('/_authenticated').useRouteContext();
  const queryClient = useQueryClient();
  const [conversationId, setConversationId] = useState('');
  const [creatingNew, setCreatingNew] = useState(false);
  const [scenario, setScenario] = useState<TutorScenario>('daily');
  const [draft, setDraft] = useState('');
  const [creating, setCreating] = useState(false);
  const [sending, setSending] = useState(false);
  const [retryMessage, setRetryMessage] = useState<ChatMessage | null>(null);

  const conversationsQuery = useQuery({
    queryKey: ['tutor-conversations', userId],
    queryFn: async () => {
      const { data, error } = await supabase.from('conversations')
        .select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(20);
      if (error) throw new Error('Não foi possível carregar suas conversas.');
      return data;
    },
  });

  const conversations = conversationsQuery.data ?? EMPTY_CONVERSATIONS;
  const selectedConversation = conversations.find(item => item.id === conversationId);

  useEffect(() => {
    const firstConversation = conversations[0];
    if (!conversationId && !creatingNew && firstConversation) {
      setConversationId(firstConversation.id);
    }
  }, [conversationId, creatingNew, conversations]);

  const messagesQuery = useQuery({
    queryKey: ['tutor-messages', conversationId],
    enabled: !!conversationId,
    queryFn: async () => {
      const { data, error } = await supabase.from('messages')
        .select('*').eq('conversation_id', conversationId)
        .order('created_at', { ascending: true }).limit(100);
      if (error) throw new Error('Não foi possível carregar as mensagens.');
      return data;
    },
  });

  async function createConversation() {
    if (creating) return;
    setCreating(true);
    const { data, error } = await supabase.from('conversations')
      .insert({ user_id: userId, scenario }).select('*').single();
    if (error || !data) {
      toast.error('Não foi possível iniciar uma conversa.');
      setCreating(false);
      return;
    }
    setConversationId(data.id);
    setRetryMessage(null);
    setCreatingNew(false);
    await queryClient.invalidateQueries({ queryKey: ['tutor-conversations', userId] });
    setCreating(false);
  }

  async function requestTutor(userMessage: ChatMessage) {
    const history = [...(messagesQuery.data ?? []).filter(message => message.id !== userMessage.id), userMessage]
      .slice(-12)
      .map(message => ({ role: message.role === 'assistant' ? 'assistant' : 'user', content: message.content }));

    const { data, error } = await supabase.functions.invoke('ai-tutor', {
      body: {
        scenario: selectedConversation && isTutorScenario(selectedConversation.scenario) ? selectedConversation.scenario : scenario,
        profile: {
          display_name: profile.display_name,
          tutor_name: profile.tutor_name,
          level: profile.level,
          mode: profile.mode,
        },
        messages: history,
      },
    });

    if (error) {
      setRetryMessage(userMessage);
      await queryClient.invalidateQueries({ queryKey: ['tutor-messages', conversationId] });
      toast.error(await tutorErrorMessage(error));
      return;
    }

    const reply = parseTutorReply(data);
    if (!reply) {
      setRetryMessage(userMessage);
      await queryClient.invalidateQueries({ queryKey: ['tutor-messages', conversationId] });
      toast.error('O professor retornou uma resposta inválida. Sua mensagem foi preservada; tente novamente.');
      return;
    }

    const assistantContent = reply.next_question
      ? reply.reply + '\n\n' + reply.next_question
      : reply.reply;
    const correction: Json | null = reply.correction ? {
      original: reply.correction.original,
      corrected: reply.correction.corrected,
      explanation_pt: reply.correction.explanation_pt,
      ...(reply.correction.translation_pt ? { translation_pt: reply.correction.translation_pt } : {}),
    } : null;
    const { error: saveAssistantError } = await supabase.from('messages').insert({
      conversation_id: conversationId,
      role: 'assistant',
      content: assistantContent,
      correction,
    });
    if (saveAssistantError) {
      toast.error('A resposta chegou, mas não foi possível salvá-la no histórico. Atualize a conversa para verificar.');
    } else {
      setRetryMessage(null);
    }
    await queryClient.invalidateQueries({ queryKey: ['tutor-messages', conversationId] });
  }

  async function sendMessage(event: FormEvent) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || !conversationId || sending) return;
    setSending(true);
    setDraft('');

    try {
      const { data: userMessage, error: saveUserError } = await supabase.from('messages')
        .insert({ conversation_id: conversationId, role: 'user', content })
        .select('*').single();
      if (saveUserError || !userMessage) {
        setDraft(content);
        toast.error('Não foi possível salvar sua mensagem. Tente novamente.');
        return;
      }
      await requestTutor(userMessage);
    } catch {
      setDraft(content);
      toast.error('Ocorreu um erro inesperado ao enviar sua mensagem.');
      await queryClient.invalidateQueries({ queryKey: ['tutor-messages', conversationId] });
    } finally {
      setSending(false);
    }
  }

  async function retryLastMessage() {
    if (!retryMessage || sending) return;
    setSending(true);
    try {
      await requestTutor(retryMessage);
    } catch {
      toast.error('Não foi possível repetir a chamada. Sua mensagem continua salva.');
    } finally {
      setSending(false);
    }
  }

  return <main className="mx-auto max-w-3xl space-y-5 p-4 pb-24">
    <header className="space-y-2">
      <div className="text-xs font-semibold tracking-widest text-primary">SEU PROFESSOR PARTICULAR</div>
      <h1 className="text-3xl font-bold">{profile.tutor_name}</h1>
      <p className="text-muted-foreground">Converse, construa frases e entenda seus erros com explicações em português.</p>
    </header>

    <Card>
      <CardHeader className="space-y-3">
        <div className="flex items-center gap-2 font-semibold"><MessageCircle size={18} className="text-primary"/>Suas conversas</div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <select aria-label="Selecionar conversa" value={conversationId} onChange={event => { const value=event.target.value; if(value){setCreatingNew(false);setRetryMessage(null);setConversationId(value);}else{setRetryMessage(null);setCreatingNew(true);setConversationId('');} }} className="min-h-10 flex-1 rounded-md border border-input bg-background px-3 text-sm">
            <option value="">{conversations.length===0?'Nenhuma conversa iniciada':'Nova conversa…'}</option>
            {conversations.map(item=><option key={item.id} value={item.id}>{TUTOR_SCENARIOS.find(option=>option.id===item.scenario)?.label??'Conversa'} · {new Date(item.created_at).toLocaleDateString('pt-BR')}</option>)}
          </select>
          <Button variant="outline" onClick={() => { setRetryMessage(null); setCreatingNew(true); setConversationId(''); }}>Nova conversa</Button>
        </div>
        {!conversationId && (creatingNew || conversations.length===0) && <div className="space-y-3 rounded-xl bg-muted p-4">
          <label htmlFor="tutor-scenario" className="text-sm font-medium">Escolha o assunto para praticar</label>
          <select id="tutor-scenario" value={scenario} onChange={event => { const value=event.target.value; if(isTutorScenario(value)) setScenario(value); }} className="min-h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
            {TUTOR_SCENARIOS.map(item=><option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
          <Button className="w-full" onClick={() => void createConversation()} disabled={creating}><Plus size={17} className="mr-2"/>{creating?'Iniciando…':'Iniciar conversa'}</Button>
        </div>}
      </CardHeader>
    </Card>

    {conversationId && <>
      <div className="flex items-center justify-between gap-2 text-sm"><span className="font-medium">{TUTOR_SCENARIOS.find(item=>item.id===selectedConversation?.scenario)?.label??'Prática de inglês'}</span><span className="text-xs text-muted-foreground">Nível {profile.level}</span></div>
      <Card>
        <CardContent className="space-y-4 p-4 sm:p-5" aria-live="polite" aria-relevant="additions">
          {messagesQuery.isLoading&&<p className="text-sm text-muted-foreground">Carregando conversa…</p>}
          {messagesQuery.isError&&<p role="alert" className="text-sm text-destructive">Não foi possível carregar as mensagens.</p>}
          {!messagesQuery.isLoading&&(messagesQuery.data??[]).length===0&&<div className="space-y-2 py-6 text-center"><span className="mx-auto grid size-12 place-items-center rounded-full bg-primary/10 text-primary"><Bot/></span><h2 className="font-semibold">Vamos praticar juntos?</h2><p className="text-sm text-muted-foreground">Escreva uma frase ou conte o que gostaria de aprender. Vou orientar uma etapa de cada vez.</p></div>}
          {(messagesQuery.data??[]).map(message=>{
            const isUser=message.role==='user';
            const correction=correctionFor(message);
            return <div key={message.id} className={'flex '+(isUser?'justify-end':'justify-start')}>
              <div className={'max-w-[90%] space-y-2 rounded-2xl p-4 '+(isUser?'bg-primary text-primary-foreground':'bg-muted')}>
                <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
                {correction&&<div className="space-y-2 rounded-lg border border-primary/20 bg-background p-3 text-foreground">
                  <p className="text-xs font-semibold uppercase tracking-wide text-primary">Correção do professor</p>
                  <p className="text-sm line-through text-muted-foreground">{correction.original}</p>
                  <p className="text-sm font-semibold">{correction.corrected}</p>
                  {correction.translation_pt&&<p className="text-xs text-muted-foreground">{correction.translation_pt}</p>}
                  <p className="text-sm">{correction.explanation_pt}</p>
                </div>}
                <p className={'text-[10px] '+(isUser?'text-primary-foreground/70':'text-muted-foreground')}>{new Date(message.created_at).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}</p>
              </div>
            </div>;
          })}
          {sending&&<div className="flex justify-start"><div role="status" className="flex items-center gap-2 rounded-2xl bg-muted p-4 text-sm text-muted-foreground"><Sparkles size={16}/> {profile.tutor_name} está preparando a resposta…</div></div>}
        </CardContent>
      </Card>
      {retryMessage && <div role="alert" className="flex flex-col gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">Sua mensagem continua salva. Você pode tentar obter a resposta novamente sem enviar a mensagem em duplicidade.</p>
        <Button type="button" variant="outline" onClick={() => void retryLastMessage()} disabled={sending}>Tentar novamente</Button>
      </div>}
      <form onSubmit={sendMessage} className="space-y-2">
        <Textarea aria-label="Sua mensagem para o professor" value={draft} onChange={event=>setDraft(event.target.value)} placeholder="Escreva em inglês ou português. Ex.: I work offshore…" rows={3} maxLength={1200} disabled={sending}/>
        <div className="flex items-center justify-between gap-3"><p className="text-xs text-muted-foreground">Até 1.200 caracteres · explicações em português</p><Button type="submit" disabled={sending||!draft.trim()}><Send size={16} className="mr-2"/>{sending?'Enviando…':'Enviar mensagem'}</Button></div>
      </form>
    </>}
    <p className="text-xs text-muted-foreground">O professor usa IA para responder ao texto enviado. Esta tela ainda não faz análise acústica da voz.</p>
  </main>;
}
