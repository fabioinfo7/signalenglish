import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

type SpeakOptions = {
  rate?: number | undefined;
  voiceName?: string | undefined;
  onBoundary?: (word: string, charIndex: number) => void;
  onEnd?: () => void;
};

const preferredVoice = (voice: SpeechSynthesisVoice) =>
  /natural|online|neural|microsoft (aria|jenny|guy|ana|andrew|ava|brian)|google/i.test(voice.name);
const englishVoice = (voice: SpeechSynthesisVoice) => /^en(?:[-_]|$)/i.test(voice.lang);

function sortVoices(list: SpeechSynthesisVoice[]) {
  return [...list].filter(englishVoice).toSorted((a, b) => {
    const naturalDifference = Number(preferredVoice(b)) - Number(preferredVoice(a));
    if (naturalDifference) return naturalDifference;
    // Keep every available English voice; local voices remain easy to find.
    return Number(b.localService) - Number(a.localService) || a.name.localeCompare(b.name);
  });
}

export function useSpeech(defaultRate = 0.8, defaultVoiceName = '') {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [supported, setSupported] = useState(false);
  const [activeWord, setActiveWord] = useState('');
  const keepAlive = useRef<number | null>(null);
  const utterances = useRef<SpeechSynthesisUtterance[]>([]);

  const refreshVoices = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    setVoices(sortVoices(window.speechSynthesis.getVoices()));
  }, []);

  const stop = useCallback(() => {
    if (keepAlive.current) window.clearInterval(keepAlive.current);
    keepAlive.current = null;
    utterances.current = [];
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    setActiveWord('');
  }, []);

  useEffect(() => {
    const available = typeof window !== 'undefined' && 'speechSynthesis' in window;
    setSupported(available);
    if (!available) return;
    const refresh = () => refreshVoices();
    const refreshOnReturn = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    refresh();
    window.speechSynthesis.addEventListener('voiceschanged', refresh);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refreshOnReturn);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', refresh);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refreshOnReturn);
      stop();
    };
  }, [refreshVoices, stop]);

  const speak = useCallback((text: string, options: SpeakOptions = {}) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      toast.error('Seu navegador não oferece leitura de voz. Recomendamos Microsoft Edge ou Google Chrome.');
      return;
    }
    const clean = text.trim();
    if (!clean) return;
    stop();

    const rate = Math.min(1.2, Math.max(0.5, options.rate ?? defaultRate));
    const selectedName = options.voiceName ?? defaultVoiceName;
    const selected = voices.find(v => v.voiceURI === selectedName || v.name === selectedName);
    // Short phrases stay in one utterance so the browser can preserve natural intonation.
    // Long passages are split only at sentence boundaries to avoid browser speech limits.
    const chunks = clean.length <= 260
      ? [clean]
      : clean.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [clean];
    let globalOffset = 0;

    utterances.current = chunks.map((chunk, index) => {
      const spokenChunk = chunk.trim();
      const utterance = new SpeechSynthesisUtterance(spokenChunk);
      utterance.lang = selected?.lang ?? 'en-US';
      utterance.voice = selected ?? null;
      utterance.rate = rate;
      utterance.pitch = 1;
      utterance.volume = 1;
      const offset = clean.indexOf(chunk, globalOffset);
      globalOffset = Math.max(globalOffset, offset + chunk.length);
      utterance.addEventListener('boundary', event => {
        if (event.name === 'word') {
          const word = spokenChunk.slice(event.charIndex).match(/^[^\\s,.;!?]+/)?.[0] ?? '';
          setActiveWord(word);
          options.onBoundary?.(word, offset + event.charIndex);
        }
      });
      utterance.addEventListener('error', event => {
        if (event.error !== 'canceled' && event.error !== 'interrupted') {
          toast.error('Não foi possível reproduzir a voz. Tente novamente ou escolha outra voz.');
        }
      });
      utterance.addEventListener('end', () => {
        const next = utterances.current[index + 1];
        if (next) {
          window.speechSynthesis.speak(next);
          return;
        }
        if (keepAlive.current) window.clearInterval(keepAlive.current);
        keepAlive.current = null;
        setActiveWord('');
        options.onEnd?.();
      });
      return utterance;
    });

    keepAlive.current = window.setInterval(() => {
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.pause();
        window.speechSynthesis.resume();
      }
    }, 10000);
    const first = utterances.current[0];
    if (first) window.speechSynthesis.speak(first);
  }, [defaultRate, defaultVoiceName, stop, voices]);

  const speakPortuguese = useCallback((text: string) => {
    if (!('speechSynthesis' in window)) return;
    stop();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    utterance.rate = 0.96;
    utterance.pitch = 1.02;
    utterance.volume = 1;
    const ptVoices = window.speechSynthesis.getVoices().filter(v => /^pt-BR/i.test(v.lang));
    const ptVoice = ptVoices.find(v => /natural|online|neural|francisca|antonio|microsoft|google/i.test(v.name)) ?? ptVoices[0];
    if (ptVoice) utterance.voice = ptVoice;
    window.speechSynthesis.speak(utterance);
  }, [stop]);

  return { voices, supported, activeWord, speak, speakPortuguese, stop, refreshVoices };
}
