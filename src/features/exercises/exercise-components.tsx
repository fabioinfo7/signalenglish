import { useEffect, useRef, useState } from 'react';
import { GripVertical, Headphones, Mic, Pause, Play, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { useSpeech } from '@/hooks/use-speech';
import { useRecognition } from '@/hooks/use-recognition';
import { usePronunciationScore } from '@/hooks/use-pronunciation-score';
import { compareExerciseAnswer, normalizeExerciseAnswer } from './exercise-utils';
import type { ExerciseProps } from './exercise-types';

function Translation({ text, show = true }: { text: string; show?: boolean }) {
  return show && text ? <p className="text-sm text-muted-foreground">{text}</p> : null;
}
function ResultMessage({ correct, message }: { correct: boolean | null; message: string }) {
  if (correct === null) return null;
  return <p role="status" className={correct ? 'rounded-lg bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300' : 'rounded-lg bg-destructive/10 p-3 text-sm text-destructive'}>{message}</p>;
}

export function ListenAndChoose({ exercise, onComplete, speechRate = .8, voiceName, showTranslation }: ExerciseProps) {
  const speech = useSpeech(speechRate, voiceName);
  const [chosen, setChosen] = useState('');
  const [result, setResult] = useState<boolean | null>(null);
  const options = exercise.options?.length ? exercise.options : [exercise.answer, 'A rede está fora do ar.', 'Eu trabalho embarcado.', 'Preciso de ajuda.'];
  function check(value: string) {
    if (result !== null) return;
    setChosen(value);
    const correct = compareExerciseAnswer(exercise.answer, value);
    setResult(correct);
    onComplete({ correct, answer: value, score: correct ? 100 : 0, expectedAnswer: exercise.prompt_en, translation: exercise.translation_pt });
  }
  return <div className="space-y-4">
    <p className="text-sm text-muted-foreground">{exercise.instruction_pt}</p>
    <Button className="w-full" onClick={() => speech.speak(exercise.prompt_en)}><Volume2 className="mr-2"/>Ouvir frase</Button>
    <div className="grid gap-2">{options.map((option,index)=><Button key={option+index} variant={chosen===option?'default':'outline'} className="h-auto min-h-12 justify-start whitespace-normal text-left" disabled={result!==null} onClick={()=>check(option)}>{option}</Button>)}</div>
    <ResultMessage correct={result} message={result ? 'Muito bem! Você identificou o significado correto.' : 'Não foi essa. Ouça novamente e observe a tradução.'}/>
    <Translation text={exercise.translation_pt} show={showTranslation}/>
  </div>;
}

export function DictationExercise({ exercise, onComplete, speechRate = .8, voiceName, showTranslation }: ExerciseProps) {
  const speech = useSpeech(speechRate, voiceName);
  const [answer,setAnswer]=useState(''); const [checked,setChecked]=useState(false); const [correct,setCorrect]=useState<boolean|null>(null);
  const firstWord=exercise.answer.trim().split(/\s+/)[0] ?? '';
  function check(){if(!answer.trim())return;const ok=compareExerciseAnswer(exercise.answer,answer);setCorrect(ok);setChecked(true);onComplete({correct:ok,answer,score:ok?100:0});}
  return <div className="space-y-4">
    <p className="text-sm text-muted-foreground">{exercise.instruction_pt}</p>
    <Button className="w-full" onClick={()=>speech.speak(exercise.prompt_en)}><Headphones className="mr-2"/>Ouvir ditado</Button>
    <Input value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Digite a frase em inglês" disabled={checked}/>
    <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={()=>setAnswer(firstWord+' ')} disabled={checked}>Revelar primeira palavra</Button><Button onClick={check} disabled={checked||!answer.trim()}>Conferir resposta</Button></div>
    <ResultMessage correct={correct} message={correct?'Perfeito! Você escreveu a frase corretamente.':'Há diferenças entre sua resposta e a frase ouvida.'}/>
    {checked&&!correct&&<div className="space-y-2 rounded-lg bg-muted p-3"><p className="text-sm font-medium">Comparação palavra por palavra</p><p className="text-xs text-muted-foreground">Verde: palavra correta. Vermelho: palavra diferente ou faltando. Laranja: palavra extra.</p><div className="flex flex-wrap gap-1">{normalizeExerciseAnswer(exercise.answer).split(' ').map((word,index)=>{const heard=normalizeExerciseAnswer(answer).split(' ')[index];const ok=heard===word;return <span key={index} className={'rounded px-2 py-1 text-sm '+(ok?'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300':'bg-destructive/15 text-destructive')}>{word}{heard&&!ok?' ← '+heard:''}</span>;})}{normalizeExerciseAnswer(answer).split(' ').slice(normalizeExerciseAnswer(exercise.answer).split(' ').length).map((word,index)=><span key={'extra-'+index} className="rounded bg-orange-500/15 px-2 py-1 text-sm text-orange-700 dark:text-orange-300">{word} (extra)</span>)}</div><p className="text-sm">Frase correta: <strong>{exercise.answer}</strong></p></div>}
    <Translation text={exercise.translation_pt} show={showTranslation}/>
  </div>;
}

export function SpeedLadder({ exercise, onComplete, onAttempt, voiceName, showTranslation }: ExerciseProps) {
  const speech = useSpeech(.6, voiceName); const recognition=useRecognition(); const result=usePronunciationScore(exercise.answer,recognition.transcript,recognition.confidence);
  const rates=[.6,.8,1,1.15]; const [level,setLevel]=useState(0); const [message,setMessage]=useState(''); const [done,setDone]=useState(false);
  function verify(){const ok=result.score>=78;if(ok&&level===rates.length-1){setDone(true);onComplete({correct:true,answer:recognition.transcript,score:result.score});setMessage('Excelente! Você chegou à velocidade final.');}else if(ok){onAttempt?.({correct:true,answer:recognition.transcript,score:result.score});setLevel(level+1);recognition.reset();setMessage('Muito bem! Vamos aumentar um pouco a velocidade.');}else{onAttempt?.({correct:false,answer:recognition.transcript,score:result.score});recognition.reset();setMessage(result.feedback||'Ainda não ficou parecido. Ouça novamente e tente outra vez.');}}
  return <div className="space-y-4">
    <p className="text-sm text-muted-foreground">{exercise.instruction_pt}</p>
    <div className="flex items-center justify-between rounded-xl bg-muted p-3"><span className="text-sm">Etapa {level+1} de 4</span><strong>{rates[level]?.toFixed(2)}×</strong></div>
    <div className="flex gap-2"><Button className="flex-1" onClick={()=>speech.speak(exercise.answer,{rate:rates[level]})}><Volume2 className="mr-2"/>Ouvir</Button><Button className="flex-1" variant={recognition.listening?'destructive':'outline'} onClick={()=>recognition.listening?recognition.stop():recognition.start()}><Mic className="mr-2"/>{recognition.listening?'Parar':'Repetir'}</Button></div>
    <p className="min-h-8 rounded-lg bg-muted p-3 text-sm">{recognition.transcript||recognition.interim||'Sua fala aparecerá aqui.'}</p>
    <Button className="w-full" onClick={verify} disabled={!recognition.transcript||done}>Conferir e avançar</Button>
    {message&&<p role="status" className="text-sm">{message}</p>}
    <Translation text={exercise.translation_pt} show={showTranslation}/>
  </div>;
}

export function ShadowingExercise({ exercise, onComplete, speechRate = .8, voiceName, showTranslation }: ExerciseProps) {
  const speech=useSpeech(speechRate,voiceName);const recognition=useRecognition();const score=usePronunciationScore(exercise.answer,recognition.transcript,recognition.confidence);
  const [heard,setHeard]=useState(false);const [done,setDone]=useState(false);
  return <div className="space-y-4">
    <p className="text-sm text-muted-foreground">{exercise.instruction_pt}</p>
    <div className="rounded-xl border p-4 text-lg font-semibold leading-relaxed">{exercise.answer.split(/\s+/).map((word,index)=><span key={index} className={heard&&speech.activeWord.toLowerCase()===word.replace(/[^a-z]/gi,'').toLowerCase()?'rounded bg-primary px-1 text-primary-foreground':''}>{word}{' '}</span>)}</div>
    <div className="flex gap-2"><Button className="flex-1" onClick={()=>{setHeard(true);speech.speak(exercise.answer,{onEnd:()=>setHeard(false)});}}><Volume2 className="mr-2"/>Ouvir e acompanhar</Button><Button className="flex-1" variant={recognition.listening?'destructive':'outline'} onClick={()=>recognition.listening?recognition.stop():recognition.start()}><Mic className="mr-2"/>{recognition.listening?'Parar':'Minha vez'}</Button></div>
    <p className="rounded-lg bg-muted p-3 text-sm">{recognition.transcript||recognition.interim||'Repita a frase depois do modelo.'}</p>
    <Button className="w-full" disabled={!recognition.transcript||done} onClick={()=>{const ok=score.score>=75;setDone(true);onComplete({correct:ok,answer:recognition.transcript,score:score.score});}}>Conferir minha fala</Button>
    {done&&<p className="text-sm">Sua aproximação da frase: {score.score} pontos. {score.feedback}</p>}
    <Translation text={exercise.translation_pt} show={showTranslation}/>
  </div>;
}

export function FillTheGap({ exercise, onComplete, speechRate = .8, voiceName, showTranslation }: ExerciseProps) {
  const speech=useSpeech(speechRate,voiceName);const [answer,setAnswer]=useState('');const [done,setDone]=useState(false);const [correct,setCorrect]=useState<boolean|null>(null);
  function check(){const ok=compareExerciseAnswer(exercise.answer,answer);setCorrect(ok);setDone(true);onComplete({correct:ok,answer,score:ok?100:0});}
  return <div className="space-y-4"><p className="text-sm text-muted-foreground">{exercise.instruction_pt}</p><Button className="w-full" onClick={()=>speech.speak(exercise.voice_text??exercise.answer)}><Volume2 className="mr-2"/>Ouvir frase</Button><p className="text-center text-xl font-semibold">{exercise.prompt_en}</p><Input value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Digite a palavra que falta" disabled={done}/><Button className="w-full" onClick={check} disabled={done||!answer.trim()}>Conferir</Button><ResultMessage correct={correct} message={correct?'Muito bem! Palavra correta.':'A palavra esperada era “'+exercise.answer+'”.'}/><Translation text={exercise.translation_pt} show={showTranslation}/></div>;
}

export function WordOrder({ exercise, onComplete, speechRate = .8, voiceName, showTranslation }: ExerciseProps) {
  const speech=useSpeech(speechRate,voiceName);const [remaining,setRemaining]=useState((exercise.words??exercise.answer.split(/\s+/)).map((word,index)=>({word,id:index})));const [placed,setPlaced]=useState<{word:string;id:number}[]>([]);const [done,setDone]=useState(false);const [correct,setCorrect]=useState<boolean|null>(null);const [dragged,setDragged]=useState<number|null>(null);
  function place(id:number){const item=remaining.find(x=>x.id===id);if(!item)return;setPlaced(old=>[...old,item]);setRemaining(old=>old.filter(x=>x.id!==id));}
  function remove(id:number){const item=placed.find(x=>x.id===id);if(!item)return;setRemaining(old=>[...old,item]);setPlaced(old=>old.filter(x=>x.id!==id));}
  function check(){const answer=placed.map(x=>x.word).join(' ');const ok=compareExerciseAnswer(exercise.answer,answer);setCorrect(ok);setDone(true);onComplete({correct:ok,answer,score:ok?100:0});}
  return <div className="space-y-4"><p className="text-sm text-muted-foreground">{exercise.instruction_pt}</p><Button className="w-full" variant="outline" onClick={()=>speech.speak(exercise.answer)}><Volume2 className="mr-2"/>Ouvir frase correta</Button><div onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(dragged!==null)place(dragged);setDragged(null);}} className="flex min-h-16 flex-wrap gap-2 rounded-xl border border-dashed p-3">{placed.map(item=><button key={item.id} type="button" onClick={()=>!done&&remove(item.id)} className="rounded-lg bg-primary px-3 py-2 text-primary-foreground">{item.word}</button>)}{placed.length===0&&<span className="text-sm text-muted-foreground">Arraste ou toque nas palavras abaixo.</span>}</div><div className="flex flex-wrap gap-2">{remaining.map(item=><button key={item.id} type="button" draggable onDragStart={()=>setDragged(item.id)} onClick={()=>place(item.id)} disabled={done} className="flex items-center gap-1 rounded-lg border px-3 py-2 text-sm disabled:opacity-50"><GripVertical size={14}/>{item.word}</button>)}</div><Button className="w-full" onClick={check} disabled={done||placed.length!== (exercise.words??exercise.answer.split(/\s+/)).length}>Conferir ordem</Button><ResultMessage correct={correct} message={correct?'Frase organizada corretamente!':'A ordem correta é: '+exercise.answer}/><Translation text={exercise.translation_pt} show={showTranslation}/></div>;
}

export function MinimalPairs({ exercise, onComplete, onAttempt, voiceName }: ExerciseProps) {
  const pairs=[
    {left:'ship',right:'sheep',left_pt:'navio',right_pt:'ovelha',answer:'sheep'},
    {left:'live',right:'leave',left_pt:'morar/viver',right_pt:'sair/deixar',answer:'leave'},
    {left:'full',right:'fool',left_pt:'cheio',right_pt:'bobo',answer:'fool'},
    {left:'think',right:'sink',left_pt:'pensar',right_pt:'pia/afundar',answer:'think'},
    {left:'three',right:'free',left_pt:'três',right_pt:'livre/grátis',answer:'three'},
    {left:'work',right:'walk',left_pt:'trabalho',right_pt:'caminhar',answer:'work'},
  ];
  const [round,setRound]=useState(0);const [chosen,setChosen]=useState('');const [done,setDone]=useState(false);const [played,setPlayed]=useState(false);const [message,setMessage]=useState('');
  const pair=pairs[round]!;
  const speech=useSpeech(.75,voiceName);const recognition=useRecognition();
  function choose(value:string){if(done||!played)return;setChosen(value);if(value!==pair.answer){onAttempt?.({correct:false,answer:value,score:0,expectedAnswer:pair.answer,translation:pair.right_pt});setMessage('Essa não. Ouça novamente e observe o som inicial e a vogal.');setChosen('');setPlayed(false);}}
  function verifyVoice(){
    const ok=compareExerciseAnswer(pair.answer,recognition.transcript);
    if(!ok){onAttempt?.({correct:false,answer:recognition.transcript,score:0,expectedAnswer:pair.answer,translation:pair.right_pt});setMessage('A palavra falada ficou diferente. Ouça o modelo e tente novamente.');recognition.reset();return;}
    const next=round+1;onAttempt?.({correct:true,answer:recognition.transcript,score:100,expectedAnswer:pair.answer,translation:pair.right_pt});
    if(next>=pairs.length){setDone(true);onComplete({correct:true,answer:'6 pares ouvidos e repetidos corretamente',score:100});setMessage('Excelente! Você praticou os seis pares de sons.');}
    else{setRound(next);setChosen('');setPlayed(false);recognition.reset();setMessage('Muito bem! Próximo par.');}
  }
  return <div className="space-y-4">
    <p className="text-sm text-muted-foreground">{exercise.instruction_pt}</p>
    <div className="flex items-center justify-between text-sm"><span>Par {round+1} de {pairs.length}</span><span>{pair.left_pt} × {pair.right_pt}</span></div>
    <Button className="w-full" onClick={()=>{speech.speak(pair.answer);setPlayed(true);}}><Headphones className="mr-2"/>Ouvir palavra do desafio</Button>
    <div className="grid grid-cols-2 gap-2">{[pair.left,pair.right].map(word=><Button key={word} variant="outline" onClick={()=>speech.speak(word)}><Volume2 className="mr-2"/>{word}</Button>)}</div>
    <p className="text-sm text-muted-foreground">Qual palavra foi dita?</p>
    <div className="grid grid-cols-2 gap-2">{[pair.left,pair.right].map((word,index)=><Button key={word} variant={chosen===word?'default':'outline'} disabled={done||!played} onClick={()=>choose(word)}>{word}<span className="ml-2 text-xs opacity-70">{index===0?pair.left_pt:pair.right_pt}</span></Button>)}</div>
    {chosen===pair.answer&&!done&&<><p className="text-sm">Agora fale a palavra em voz alta.</p><Button className="w-full" variant={recognition.listening?'destructive':'outline'} onClick={()=>recognition.listening?recognition.stop():recognition.start()}><Mic className="mr-2"/>{recognition.listening?'Parar microfone':'Falar palavra'}</Button><p className="text-sm">{recognition.transcript||recognition.interim}</p><Button className="w-full" onClick={verifyVoice} disabled={!recognition.transcript}>Conferir fala</Button></>}
    {message&&<p role="status" className="text-sm">{message}</p>}
  </div>;
}

export function NumbersAndSpelling({ exercise, onComplete, onAttempt, speechRate = .8, voiceName, showTranslation }: ExerciseProps) {
  const tasks=[
    {prompt:'Digite o número que você ouviu.',en:'The room number is two zero four.',answer:'204',pt:'O número do quarto é 204.'},
    {prompt:'Digite o horário que você ouviu.',en:'The meeting starts at seven thirty.',answer:'7:30',pt:'A reunião começa às 7h30.'},
    {prompt:'Digite o endereço IP que você ouviu.',en:'The IP address is one nine two dot one six eight dot zero dot ten.',answer:'192.168.0.10',pt:'O endereço IP é 192.168.0.10.'},
    {prompt:'Digite o código que você ouviu.',en:'The access code is four eight two six.',answer:'4826',pt:'O código de acesso é 4826.'},
    {prompt:'Escreva as letras usando o alfabeto fonético NATO.',en:'Bravo, Alpha, Charlie.',answer:'BAC',pt:'As letras são B, A e C.'},
  ];
  const [round,setRound]=useState(0);const [answer,setAnswer]=useState('');const [message,setMessage]=useState('');const [done,setDone]=useState(false);const speech=useSpeech(speechRate,voiceName);const task=tasks[round]!;
  function check(){
    const ok=compareExerciseAnswer(task.answer,answer);
    if(!ok){onAttempt?.({correct:false,answer,score:0,expectedAnswer:task.answer,translation:task.pt});setMessage('Ainda não. Confira os números, a ordem e os separadores e tente novamente.');return;}
    const next=round+1;onAttempt?.({correct:true,answer,score:100,expectedAnswer:task.answer,translation:task.pt});
    if(next>=tasks.length){setDone(true);onComplete({correct:true,answer:'Números, horário, IP, código e alfabeto NATO concluídos',score:100});setMessage('Muito bem! Você concluiu os cinco desafios.');}
    else{setRound(next);setAnswer('');setMessage('Correto! Próximo desafio.');}
  }
  return <div className="space-y-4">
    <p className="text-sm text-muted-foreground">{exercise.instruction_pt}</p>
    <div className="flex items-center justify-between text-sm"><span>Desafio {round+1} de {tasks.length}</span><span className="text-muted-foreground">{task.prompt}</span></div>
    <Button className="w-full" onClick={()=>speech.speak(task.en)}><Headphones className="mr-2"/>Ouvir informação</Button>
    <Input value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Digite o número, horário, IP ou letras" disabled={done}/>
    <Button className="w-full" onClick={check} disabled={done||!answer.trim()}>Conferir resposta</Button>
    {message&&<p role="status" className="text-sm">{message}</p>}
    <Translation text={task.pt} show={showTranslation}/>
    <p className="text-xs text-muted-foreground">Alfabeto NATO: Alpha, Bravo, Charlie, Delta, Echo, Foxtrot…</p>
  </div>;
}

export function VarietyListening({ exercise, onComplete, speechRate = .8, voiceName, showTranslation }: ExerciseProps) {
  const speech=useSpeech(speechRate,voiceName);const [selected,setSelected]=useState('');const [played,setPlayed]=useState<string[]>([]);const [done,setDone]=useState(false);
  const accents=[{label:'Estados Unidos',prefix:'en-US'},{label:'Reino Unido',prefix:'en-GB'},{label:'Austrália',prefix:'en-AU'},{label:'Índia',prefix:'en-IN'}];
  const available=accents.map(accent=>({...accent,voice:speech.voices.find(v=>v.lang.toLowerCase().startsWith(accent.prefix.toLowerCase()))})).filter(item=>item.voice);
  function play(item:typeof available[number]){setSelected(item.prefix);const next=played.includes(item.prefix)?played:[...played,item.prefix];setPlayed(next);speech.speak(exercise.prompt_en,{voiceName:item.voice?.name});if(next.length>=Math.min(4,available.length)&&!done){setDone(true);onComplete({correct:true,answer:next.join(', '),score:100});}}
  return <div className="space-y-4"><p className="text-sm text-muted-foreground">{exercise.instruction_pt}</p><p className="rounded-xl bg-muted p-3 text-lg font-semibold">{exercise.prompt_en}</p><div className="grid grid-cols-2 gap-2">{accents.map(accent=>{const item=available.find(v=>v.prefix===accent.prefix);return <Button key={accent.prefix} variant={selected===accent.prefix?'default':'outline'} disabled={!item} onClick={()=>item&&play(item)}>{accent.label}</Button>;})}</div>{available.length===0&&<div className="space-y-2"><p className="text-sm text-muted-foreground">Este navegador não possui vozes regionais em inglês instaladas. Você pode continuar com a voz padrão.</p><Button variant="outline" className="w-full" onClick={()=>{speech.speak(exercise.prompt_en);if(!done){setDone(true);onComplete({correct:true,answer:'Ouviu com a voz padrão do navegador',score:100});}}}>Ouvir com voz padrão</Button></div>}<p className="text-xs text-muted-foreground">{played.length} sotaque(s) reproduzido(s). A disponibilidade depende das vozes instaladas.</p><Translation text={exercise.translation_pt} show={showTranslation}/></div>;
}

export function ABLoop({ exercise, onComplete, voiceName, showTranslation }: ExerciseProps) {
  const [rate,setRate]=useState(.8);const [loop,setLoop]=useState(false);const [plays,setPlays]=useState(0);const [excerpt,setExcerpt]=useState(exercise.prompt_en);const speech=useSpeech(rate,voiceName);const loopRef=useRef(false);const doneRef=useRef(false);
  useEffect(()=>{loopRef.current=loop;},[loop]);useEffect(()=>()=>{loopRef.current=false;speech.stop();},[speech.stop]);
  function play(){speech.speak(excerpt,{rate,onEnd:()=>{setPlays(n=>n+1);if(!doneRef.current){doneRef.current=true;onComplete({correct:true,answer:excerpt,score:100});}if(loopRef.current)window.setTimeout(()=>{if(loopRef.current)play();},250);}});}
  return <div className="space-y-4"><p className="text-sm text-muted-foreground">{exercise.instruction_pt}</p><label className="block space-y-2 text-sm">Trecho para repetir<Input value={excerpt} onChange={e=>setExcerpt(e.target.value)} maxLength={180}/></label><div className="flex items-center justify-between"><label htmlFor="ab-rate" className="text-sm">Velocidade</label><strong>{rate.toFixed(2)}×</strong></div><Slider id="ab-rate" min={.6} max={1.15} step={.05} value={[rate]} onValueChange={v=>setRate(v[0]??.8)}/><div className="flex gap-2"><Button className="flex-1" onClick={play} disabled={!excerpt.trim()}><Play className="mr-2"/>Reproduzir</Button><Button variant="outline" className="flex-1" onClick={()=>{setLoop(false);loopRef.current=false;speech.stop();}}><Pause className="mr-2"/>Parar</Button></div><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={loop} onChange={e=>{setLoop(e.target.checked);loopRef.current=e.target.checked;}}/>Repetir automaticamente</label><p className="text-xs text-muted-foreground">Reproduções: {plays}</p><Translation text={exercise.translation_pt} show={showTranslation}/></div>;
}

export function ExerciseView(props: ExerciseProps) {
  switch(props.exercise.type){
    case 'listen-and-choose': return <ListenAndChoose {...props}/>;
    case 'dictation': return <DictationExercise {...props}/>;
    case 'speed-ladder': return <SpeedLadder {...props}/>;
    case 'shadowing': return <ShadowingExercise {...props}/>;
    case 'fill-the-gap': return <FillTheGap {...props}/>;
    case 'word-order': return <WordOrder {...props}/>;
    case 'minimal-pairs': return <MinimalPairs {...props}/>;
    case 'numbers-spelling': return <NumbersAndSpelling {...props}/>;
    case 'variety-listening': return <VarietyListening {...props}/>;
    case 'ab-loop': return <ABLoop {...props}/>;
    default: return null;
  }
}
