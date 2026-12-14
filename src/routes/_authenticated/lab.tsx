import { createFileRoute, getRouteApi } from '@tanstack/react-router';
import { pageHead } from '@/lib/page-head';
import { PronunciationPractice } from '@/features/pronunciation/pronunciation-practice';
const samples=[
 {en:'Hello, my name is Alex.',pt:'Olá, meu nome é Alex.'},
 {en:'I work in IT support.',pt:'Eu trabalho com suporte de TI.'},
 {en:'I work offshore.',pt:'Eu trabalho embarcado.'},
 {en:'Can you help me, please?',pt:'Você pode me ajudar, por favor?'},
 {en:'Can you repeat, please?',pt:'Você pode repetir, por favor?'},
 {en:'Speak slowly, please.',pt:'Fale devagar, por favor.'},
 {en:"I don't understand.",pt:'Eu não entendo.'},
 {en:'The network is down.',pt:'A rede está fora do ar.'},
 {en:'The server is very slow.',pt:'O servidor está muito lento.'},
 {en:'I need to restart the computer.',pt:'Eu preciso reiniciar o computador.'},
];
export const Route=createFileRoute('/_authenticated/lab')({head:()=>pageHead('Laboratório de pronúncia'),component:Lab});
function Lab(){const {profile}=getRouteApi('/_authenticated').useRouteContext();return <main className="mx-auto max-w-3xl space-y-5 p-4 pb-24"><div className="text-xs font-semibold tracking-widest text-primary">FASE 2 · LABORATÓRIO</div><h1 className="text-3xl font-bold">Teste sua pronúncia</h1><p className="text-muted-foreground">Escolha uma frase, ouça o modelo e repita. As orientações aparecem em português.</p><div className="space-y-3">{samples.map((item,index)=><details key={item.en} open={index===0} className="rounded-2xl border border-border bg-card p-4"><summary className="cursor-pointer list-none space-y-1"><span className="block text-xs text-muted-foreground">FRASE {index+1}</span><strong className="block">{item.en}</strong><small className="block text-muted-foreground">{item.pt}</small></summary><div className="mt-4"><PronunciationPractice target={item.en} translation={item.pt} rate={Number(profile.speech_rate)} voiceName={profile.voice_name??''} showTranslation={profile.show_pt_hints} readFeedbackAloud={profile.read_feedback_aloud}/></div></details>)}</div></main>}
