import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

type SpeakOptions = { rate?: number; voiceName?: string; onBoundary?: (word: string, charIndex: number) => void; onEnd?: () => void };
type SpeechWindow = Window & { speechSynthesis: SpeechSynthesis };
const preferredVoice = (voice: SpeechSynthesisVoice) => /natural|online|neural|microsoft (aria|jenny|guy|ana|andrew|ava|brian)|google/i.test(voice.name);
const englishVoice = (voice: SpeechSynthesisVoice) => /^en[-_]/i.test(voice.lang);

export function useSpeech(defaultRate = 0.8, defaultVoiceName = '') {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [supported, setSupported] = useState(false);
  const [activeWord, setActiveWord] = useState('');
  const keepAlive = useRef<number | null>(null);
  const utterances = useRef<SpeechSynthesisUtterance[]>([]);

  const stop = useCallback(() => {
    if (keepAlive.current) window.clearInterval(keepAlive.current);
    keepAlive.current = null; utterances.current = [];
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    setActiveWord('');
  }, []);

  useEffect(() => {
    const available = typeof window !== 'undefined' && 'speechSynthesis' in window;
    setSupported(available);
    if (!available) return;
    const refresh = () => {
      const list = (window as SpeechWindow).speechSynthesis.getVoices().filter(englishVoice);
      list.sort((a, b) => Number(preferredVoice(b)) - Number(preferredVoice(a)));
      setVoices(list);
    };
    refresh(); window.speechSynthesis.addEventListener('voiceschanged', refresh);
    return () => { window.speechSynthesis.removeEventListener('voiceschanged', refresh); stop(); };
  }, [stop]);

  const speak = useCallback((text: string, options: SpeakOptions = {}) => {
    if (!('speechSynthesis' in window)) { toast.error('Seu navegador não oferece leitura de voz. Recomendamos Chrome ou Edge.'); return; }
    const clean = text.trim(); if (!clean) return;
    stop();
    const rate = Math.min(1.2, Math.max(0.5, options.rate ?? defaultRate));
    const selected = voices.find(v => v.name === (options.voiceName ?? defaultVoiceName));
    const chunks = clean.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [clean];
    let globalOffset = 0;
    utterances.current = chunks.map((chunk, index) => {
      const spokenChunk = chunk.trim();
      const utterance = new SpeechSynthesisUtterance(spokenChunk);
      utterance.lang = selected?.lang ?? 'en-US'; utterance.rate = rate;
      if (selected) utterance.voice = selected;
      const offset = clean.indexOf(chunk, globalOffset); globalOffset = Math.max(globalOffset, offset + chunk.length);
      utterance.onboundary = event => {
        if (event.name === 'word') {
          const word = spokenChunk.slice(event.charIndex).match(/^[^\s,.;!?]+/)?.[0] ?? '';
          setActiveWord(word); options.onBoundary?.(word, offset + event.charIndex);
        }
      };
      utterance.onerror = () => toast.error('Não foi possível reproduzir a voz. Tente novamente ou escolha outra voz.');
      utterance.onend = () => { if (index === chunks.length - 1) { if (keepAlive.current) window.clearInterval(keepAlive.current); keepAlive.current = null; setActiveWord(''); options.onEnd?.(); } };
      return utterance;
    });
    keepAlive.current = window.setInterval(() => { if (window.speechSynthesis.speaking) { window.speechSynthesis.pause(); window.speechSynthesis.resume(); } }, 10000);
    utterances.current.forEach((utterance, index) => {
      if (index > 0) { const previous = utterances.current[index - 1]; previous?.addEventListener('end', () => window.setTimeout(() => window.speechSynthesis.speak(utterance), 180), { once: true }); }
    });
    const first = utterances.current[0]; if (first) window.speechSynthesis.speak(first);
  }, [defaultRate, defaultVoiceName, stop, voices]);

  const speakPortuguese = useCallback((text: string) => {
    if (!('speechSynthesis' in window)) return;
    stop(); const utterance = new SpeechSynthesisUtterance(text); utterance.lang = 'pt-BR'; utterance.rate = 0.95;
    const allVoices = window.speechSynthesis.getVoices();
    const ptVoices = allVoices.filter(v => /^pt-BR/i.test(v.lang));
    const ptVoice = ptVoices.find(v => /natural|online|neural|francisca|antonio|microsoft|google/i.test(v.name)) ?? ptVoices[0];
    if (ptVoice) utterance.voice = ptVoice;
    utterance.rate = 0.96;
    utterance.pitch = 1.02;
    utterance.volume = 1;
    window.speechSynthesis.speak(utterance);
  }, [stop]);

  return { voices, supported, activeWord, speak, speakPortuguese, stop };
}
