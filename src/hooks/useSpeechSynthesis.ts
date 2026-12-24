import { useCallback, useEffect, useRef, useState } from 'react';
import type { LanguageCode } from '../types.ts';
import { LANGUAGE_MAP } from '../utils/i18n.ts';

export type SpeechStatus = 'idle' | 'speaking' | 'paused';

export interface SpeechController {
  supported: boolean;
  status: SpeechStatus;
  activeMessageId: string | null;
  spokenCharIndex: number;
  voiceNotice: string | null;
  speak: (messageId: string, text: string, lang: LanguageCode) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
}

function cleanTextForSpeech(raw: string): string {
  return raw
    .replace(/\[\[ROOM:[a-z-]+\]\]/g, '')
    .replace(/\*\*/g, '')
    .replace(/^[•\-*]\s+/gm, '')
    .replace(/`+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function useSpeechSynthesis(rate: number): SpeechController {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [status, setStatus] = useState<SpeechStatus>('idle');
  const [activeMessageId, setActiveMessageId] = useState<string | null>(null);
  const [spokenCharIndex, setSpokenCharIndex] = useState<number>(-1);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (!supported) return;
    const synth = window.speechSynthesis;
    const loadVoices = () => {
      setVoices(synth.getVoices());
    };
    loadVoices();
    synth.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      synth.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, [supported]);

  const stop = useCallback(() => {
    if (!supported) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
    utteranceRef.current = null;
    setStatus('idle');
    setActiveMessageId(null);
    setSpokenCharIndex(-1);
  }, [supported]);

  // Stop speech when component unmounts
  useEffect(() => {
    return () => {
      if (supported) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, [supported]);

  const pickVoice = useCallback(
    (lang: LanguageCode): { voice: SpeechSynthesisVoice | null; exactMatch: boolean } => {
      const targetLocale = LANGUAGE_MAP.get(lang)?.speechLocale ?? 'en-IN';
      const prefix = lang.toLowerCase();
      const exact = voices.find((v) => v.lang.toLowerCase() === targetLocale.toLowerCase());
      if (exact) return { voice: exact, exactMatch: true };
      const byPrefix = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
      if (byPrefix) return { voice: byPrefix, exactMatch: true };
      if (lang === 'en') {
        const anyEn = voices.find((v) => v.lang.toLowerCase().startsWith('en'));
        if (anyEn) return { voice: anyEn, exactMatch: true };
      }
      return { voice: voices[0] ?? null, exactMatch: false };
    },
    [voices]
  );

  const speak = useCallback(
    (messageId: string, text: string, lang: LanguageCode) => {
      if (!supported) {
        setVoiceNotice('Speech playback is not supported in this browser.');
        return;
      }
      const cleaned = cleanTextForSpeech(text);
      if (!cleaned) return;

      // Stop any ongoing audio first
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }

      const utterance = new SpeechSynthesisUtterance(cleaned);
      const targetLocale = LANGUAGE_MAP.get(lang)?.speechLocale ?? 'en-IN';
      utterance.lang = targetLocale;
      utterance.rate = Math.min(1.4, Math.max(0.7, rate));

      const { voice, exactMatch } = pickVoice(lang);
      if (voice) {
        utterance.voice = voice;
      }
      setVoiceNotice(exactMatch || lang === 'en' ? null : 'Regional voice pack unavailable; using closest available voice.');

      utterance.onstart = () => {
        setStatus('speaking');
        setActiveMessageId(messageId);
        setSpokenCharIndex(0);
      };
      utterance.onboundary = (event) => {
        if (typeof event.charIndex === 'number') {
          setSpokenCharIndex(event.charIndex);
        }
      };
      utterance.onpause = () => {
        setStatus('paused');
      };
      utterance.onresume = () => {
        setStatus('speaking');
      };
      utterance.onend = () => {
        setStatus('idle');
        setActiveMessageId(null);
        setSpokenCharIndex(-1);
        utteranceRef.current = null;
      };
      utterance.onerror = () => {
        setStatus('idle');
        setActiveMessageId(null);
        setSpokenCharIndex(-1);
        utteranceRef.current = null;
      };

      utteranceRef.current = utterance;
      setActiveMessageId(messageId);
      setStatus('speaking');
      setSpokenCharIndex(0);
      window.speechSynthesis.speak(utterance);
    },
    [pickVoice, rate, supported]
  );

  const pause = useCallback(() => {
    if (!supported) return;
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause();
      setStatus('paused');
    }
  }, [supported]);

  const resume = useCallback(() => {
    if (!supported) return;
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setStatus('speaking');
    }
  }, [supported]);

  return {
    supported,
    status,
    activeMessageId,
    spokenCharIndex,
    voiceNotice,
    speak,
    pause,
    resume,
    stop,
  };
}
