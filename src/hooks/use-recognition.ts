import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

type Alternative = { transcript: string; confidence: number };
type RecognitionResult = { isFinal: boolean; length: number; [index: number]: Alternative };
type RecognitionEvent = { resultIndex: number; results: ArrayLike<RecognitionResult> };
type RecognitionError = { error: string };
type RecognitionInstance = { lang: string; interimResults: boolean; maxAlternatives: number; addEventListener: { (type: 'result', listener: (event: RecognitionEvent) => void): void; (type: 'error', listener: (event: RecognitionError) => void): void; (type: 'end', listener: () => void): void }; start: () => void; stop: () => void; abort: () => void };
type RecognitionWindow = Window & { SpeechRecognition?: new () => RecognitionInstance; webkitSpeechRecognition?: new () => RecognitionInstance };
export type RecognitionStatus = 'idle' | 'listening' | 'processing' | 'error';

export function useRecognition(language = 'en-US') {
  const [supported, setSupported] = useState(false); const [status, setStatus] = useState<RecognitionStatus>('idle');
  const [transcript, setTranscript] = useState(''); const [interim, setInterim] = useState('');
  const [alternatives, setAlternatives] = useState<Alternative[]>([]); const [confidence, setConfidence] = useState(0);
  const instance = useRef<RecognitionInstance | null>(null); const finalText = useRef('');
  useEffect(() => { const browser = window as RecognitionWindow; setSupported(Boolean(browser.SpeechRecognition ?? browser.webkitSpeechRecognition)); return () => instance.current?.abort(); }, []);
  const stop = useCallback(() => { instance.current?.stop(); setStatus('processing'); }, []);
  const start = useCallback(() => {
    const browser = window as RecognitionWindow; const Constructor = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
    if (!Constructor) { setStatus('error'); toast.error('Seu navegador não oferece reconhecimento de voz. Recomendamos Chrome ou Edge.'); return; }
    instance.current?.abort(); finalText.current = ''; setTranscript(''); setInterim(''); setAlternatives([]); setConfidence(0);
    const recognition = new Constructor(); instance.current = recognition; recognition.lang = language; recognition.interimResults = true; recognition.maxAlternatives = 3;
    recognition.addEventListener('result', event => {
      let partial = ''; const collected: Alternative[] = [];
      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i]; if (!result) continue; const first = result[0]; if (!first) continue;
        if (result.isFinal) { finalText.current += (finalText.current ? ' ' : '') + first.transcript.trim(); for (let j = 0; j < result.length; j++) { const alternative = result[j]; if (alternative) collected.push({ transcript: alternative.transcript, confidence: alternative.confidence || 0 }); } }
        else partial += first.transcript;
      }
      setInterim(partial); setTranscript(finalText.current); if (collected.length) { setAlternatives(collected); setConfidence(collected[0]?.confidence ?? 0); }
    });
    recognition.addEventListener('error', event => { setStatus('error'); const messages: Record<string,string> = { 'not-allowed':'Permita o acesso ao microfone nas configurações do navegador.', 'service-not-allowed':'O navegador bloqueou o uso do microfone.', 'no-speech':'Não ouvimos sua voz. Tente falar um pouco mais perto do microfone.', network:'O reconhecimento de voz está sem conexão. Confira sua internet e tente novamente.', 'audio-capture':'Não encontramos um microfone disponível.' }; toast.error(messages[event.error] ?? 'Não foi possível reconhecer sua voz. Tente novamente.'); });
    recognition.addEventListener('end', () => setStatus(current => current === 'error' ? 'error' : 'idle'));
    try { setStatus('listening'); recognition.start(); } catch { setStatus('error'); toast.error('Não foi possível iniciar o microfone. Aguarde e tente novamente.'); }
  }, [language]);
  const reset = useCallback(() => { instance.current?.abort(); setStatus('idle'); setTranscript(''); setInterim(''); setAlternatives([]); setConfidence(0); finalText.current = ''; }, []);
  return { supported, status, listening: status === 'listening', transcript, interim, alternatives, confidence, start, stop, reset };
}
