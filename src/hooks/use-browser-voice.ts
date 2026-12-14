import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
interface RecognitionResult { transcript: string; }
interface RecognitionEvent { results: { [index: number]: { [index: number]: RecognitionResult } }; }
interface BrowserRecognition { lang: string; addEventListener: { (type: 'result', listener: (event: RecognitionEvent) => void): void; (type: 'error', listener: (event: { error: string }) => void): void; (type: 'end', listener: () => void): void }; start: () => void; abort: () => void; }
interface VoiceWindow extends Window { SpeechRecognition?: new () => BrowserRecognition; webkitSpeechRecognition?: new () => BrowserRecognition; }
export function useBrowserVoice() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [supported, setSupported] = useState(false);
  const [microphoneSupported, setMicrophoneSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const recognition = useRef<BrowserRecognition | null>(null);
  useEffect(() => {
    const browser: VoiceWindow = window;
    setMicrophoneSupported(Boolean(browser.SpeechRecognition ?? browser.webkitSpeechRecognition));
    setSupported('speechSynthesis' in window);
    if (!('speechSynthesis' in window)) return undefined;
    const update = () => setVoices(window.speechSynthesis.getVoices().filter(v => v.lang.startsWith('en')));
    update(); window.speechSynthesis.addEventListener('voiceschanged', update);
    return () => { window.speechSynthesis.removeEventListener('voiceschanged', update); window.speechSynthesis.cancel(); recognition.current?.abort(); };
  }, []);
  function speak(rate = 0.8, voiceName = '') {
    if (!supported) { toast.error('Para ouvir a voz, use Chrome ou Edge.'); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance('Hello! I am your English teacher.');
    utterance.lang = 'en-US'; utterance.rate = rate;
    const voice = voices.find(v => v.name === voiceName); if (voice) utterance.voice = voice;
    utterance.addEventListener('error', () => toast.error('Não foi possível tocar a voz. Tente outra voz instalada.'));
    window.speechSynthesis.speak(utterance);
  }
  function testMicrophone() {
    const browser: VoiceWindow = window;
    const Constructor = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
    if (!Constructor) { toast.error('Seu navegador não tem reconhecimento de voz. Use Chrome ou Edge.'); return; }
    const instance = new Constructor(); recognition.current = instance; instance.lang = 'en-US';
    instance.addEventListener('result', event => { setTranscript(event.results[0]?.[0]?.transcript ?? ''); });
    instance.addEventListener('error', event => { toast.error(event.error === 'not-allowed' ? 'Permita o microfone no navegador para fazer o teste.' : event.error === 'no-speech' ? 'Não ouvimos sua voz. Tente falar novamente.' : 'Não foi possível reconhecer a voz. Confira sua conexão e tente novamente.'); setListening(false); });
    instance.addEventListener('end', () => setListening(false));
    try { setTranscript(''); setListening(true); instance.start(); } catch { setListening(false); toast.error('Não foi possível iniciar o microfone. Tente novamente.'); }
  }
  return { voices, supported, microphoneSupported, listening, transcript, speak, testMicrophone };
}
