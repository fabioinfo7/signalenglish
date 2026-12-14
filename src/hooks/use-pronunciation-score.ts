import { useMemo } from 'react';
export type WordStatus = 'correct' | 'similar' | 'wrong' | 'missing' | 'extra';
export type WordResult = { expected: string; heard: string; status: WordStatus; tip: string };
export type PronunciationResult = { score: number; words: WordResult[]; feedback: string; normalizedTarget: string; normalizedRecognized: string };
const contractions: Record<string,string> = { "i'm":'i am', "you're":'you are', "we're":'we are', "they're":'they are', "it's":'it is', "don't":'do not', "doesn't":'does not', "can't":'cannot', "won't":'will not', "i've":'i have', "i'll":'i will', "that's":'that is', "there's":'there is' };
export function normalizeSpeech(value: string) { return value.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9'\s]/g, ' ').split(/\s+/).filter(Boolean).flatMap(word => (contractions[word] ?? word).split(' ')); }
function distance(a: string,b: string) { const row = Array.from({length:b.length+1},(_,i)=>i); for(let i=1;i<=a.length;i++){let prev=row[0] ?? 0;row[0]=i;for(let j=1;j<=b.length;j++){const old=row[j] ?? 0;row[j]=Math.min((row[j] ?? 0)+1,(row[j-1] ?? 0)+1,prev+((a[i-1] ?? '')===(b[j-1] ?? '')?0:1));prev=old;}}return row[b.length] ?? b.length; }
function tipFor(word: string, heard: string) {
 const rules:[RegExp,string][] = [[/^th/i,'Para o som “th”, coloque a ponta da língua entre os dentes e solte o ar suavemente.'],[/ed$/i,'No final “-ed”, pronuncie a terminação sem acrescentar um “i”.'],[/^h/i,'O “h” inicial tem um sopro leve; não comece com som de “r”.'],[/^s[bcdfghjklmnpqrstvwxz]/i,'Em “s” seguido de consoante, comece direto pelo “s”, sem colocar um “i” antes.'],[/i/i,'Preste atenção à duração da vogal: compare o som curto de “i” com o “ii” mais longo.'],[/r/i,'O “r” do inglês é suave; não vibre a língua como no português.']];
 const match=rules.find(([pattern])=>pattern.test(word)); if(match)return match[1];
 if(heard && /i$/.test(heard) && !/i$/.test(word)) return 'Evite acrescentar um “i” no final da palavra.';
 return 'Ouça o modelo novamente e repita devagar, prestando atenção aos sons finais.';
}
export function scorePronunciation(target: string, recognized: string, confidence = 0): PronunciationResult {
 const expected=normalizeSpeech(target), heard=normalizeSpeech(recognized); const n=expected.length,m=heard.length;
 const dp=Array.from({length:n+1},()=>Array(m+1).fill(0)); const back=Array.from({length:n+1},()=>Array(m+1).fill(''));
 for(let i=0;i<=n;i++){dp[i][0]=i;if(i)back[i][0]='missing';} for(let j=0;j<=m;j++){dp[0][j]=j;if(j)back[0][j]='extra';}
 for(let i=1;i<=n;i++)for(let j=1;j<=m;j++){const cost=distance(expected[i-1] ?? '',heard[j-1] ?? '')===0?0:1;const choices=[{v:(dp[i-1][j-1] ?? 0)+cost,k:'match'},{v:(dp[i-1][j] ?? 0)+1,k:'missing'},{v:(dp[i][j-1] ?? 0)+1,k:'extra'}].sort((a,b)=>a.v-b.v);dp[i][j]=choices[0]?.v ?? 0;back[i][j]=choices[0]?.k ?? 'match';}
 const aligned:WordResult[]=[];let i=n,j=m;while(i||j){const step=back[i][j];if(step==='match'){const expectedWord=expected[i-1] ?? '';const heardWord=heard[j-1] ?? '';const d=distance(expectedWord,heardWord);const status:WordStatus=d===0?'correct':d<=Math.min(2,Math.max(1,Math.floor(expectedWord.length/3)))?'similar':'wrong';aligned.unshift({expected:expectedWord,heard:heardWord,status,tip:status==='correct'?'':tipFor(expectedWord,heardWord)});i--;j--;}else if(step==='missing'){const expectedWord=expected[i-1] ?? '';aligned.unshift({expected:expectedWord,heard:'',status:'missing',tip:tipFor(expectedWord,'')});i--;}else{aligned.unshift({expected:'',heard:heard[j-1] ?? '',status:'extra',tip:'Essa palavra não aparece na frase-modelo. Tente repetir apenas o que ouviu.'});j--;}}
 const weighted=aligned.reduce((sum,w)=>sum+(w.status==='correct'?1:w.status==='similar'?0.55:0),0);const base=n?weighted/n*100:0;const confidenceFactor=confidence>0?Math.min(1,Math.max(0.75,confidence+0.25)):1;const score=Math.round(Math.max(0,Math.min(100,base*confidenceFactor)));
 const feedback=!recognized.trim()?'Não conseguimos reconhecer uma frase. Tente falar mais perto do microfone.':score>=90?'Excelente! Sua pronúncia ficou muito próxima do modelo.':score>=70?'Muito bem! Algumas palavras ainda precisam de atenção.':'Vamos com calma. Ouça o modelo e repita uma parte de cada vez.';
 return {score,words:aligned,feedback,normalizedTarget:expected.join(' '),normalizedRecognized:heard.join(' ')};
}
export function usePronunciationScore(target:string,recognized:string,confidence=0){return useMemo(()=>scorePronunciation(target,recognized,confidence),[target,recognized,confidence]);}
