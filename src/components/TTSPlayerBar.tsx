import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, Square, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { splitIntoSentences } from '../utils/learningLogic';

interface TTSPlayerBarProps {
  text: string;
  languageHint?: string;
  onSentenceChange?: (index: number) => void;
  compact?: boolean;
}

const LANG_CODE_MAP: Record<string, string> = {
  English: 'en-US',
  Hindi: 'hi-IN',
  Telugu: 'te-IN',
  Bengali: 'bn-IN',
  Tamil: 'ta-IN',
  Spanish: 'es-ES',
  French: 'fr-FR',
  German: 'de-DE',
  Arabic: 'ar-SA',
  Japanese: 'ja-JP',
};

export const TTSPlayerBar: React.FC<TTSPlayerBarProps> = ({
  text,
  languageHint = 'English',
  onSentenceChange,
  compact = false,
}) => {
  const { settings, updateSettings, notify } = useApp();
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [status, setStatus] = useState<'idle' | 'playing' | 'paused'>('idle');
  const [currentIdx, setCurrentIdx] = useState(0);
  const stoppedRef = useRef(false);

  const sentences = useMemo(() => splitIntoSentences(text), [text]);

  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    const loadVoices = () => setVoices(window.speechSynthesis.getVoices());
    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
      window.speechSynthesis.cancel();
    };
  }, []);

  const speakFrom = (index: number) => {
    if (!('speechSynthesis' in window)) {
      notify('Text-to-Speech is unavailable in this browser.', 'error');
      return;
    }
    if (sentences.length === 0) return;
    if (index >= sentences.length) {
      setStatus('idle');
      setCurrentIdx(0);
      onSentenceChange?.(-1);
      return;
    }

    stoppedRef.current = false;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(sentences[index]);
    utterance.rate = settings.ttsSpeed;
    const langCode = LANG_CODE_MAP[languageHint] ?? 'en-US';
    utterance.lang = langCode;

    const chosenVoice =
      voices.find((v) => v.name === settings.ttsVoice) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(langCode.slice(0, 2).toLowerCase()));
    if (chosenVoice) utterance.voice = chosenVoice;

    setCurrentIdx(index);
    setStatus('playing');
    onSentenceChange?.(index);

    utterance.onend = () => {
      if (!stoppedRef.current) speakFrom(index + 1);
    };
    utterance.onerror = () => {
      setStatus('idle');
      onSentenceChange?.(-1);
    };

    window.speechSynthesis.speak(utterance);
  };

  const handlePlayPause = () => {
    if (status === 'playing') {
      window.speechSynthesis?.pause();
      setStatus('paused');
    } else if (status === 'paused') {
      window.speechSynthesis?.resume();
      setStatus('playing');
    } else {
      speakFrom(currentIdx < sentences.length ? currentIdx : 0);
    }
  };

  const handleStop = () => {
    stoppedRef.current = true;
    window.speechSynthesis?.cancel();
    setStatus('idle');
    setCurrentIdx(0);
    onSentenceChange?.(-1);
  };

  return (
    <div
      className={`flex flex-wrap items-center gap-3 rounded-2xl border border-[#302642] bg-[#12101F]/90 ${
        compact ? 'p-2.5' : 'p-3.5'
      }`}
    >
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={handlePlayPause}
          disabled={sentences.length === 0}
          className="ln-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          {status === 'playing' ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          {status === 'playing' ? 'Pause' : status === 'paused' ? 'Resume' : 'Listen'}
        </button>
        {status !== 'idle' && (
          <button
            type="button"
            onClick={handleStop}
            aria-label="Stop speech playback"
            className="ln-btn-secondary rounded-xl p-2"
          >
            <Square className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 text-xs text-[#AAA0BD]">
        <Volume2 className="h-3.5 w-3.5 text-[#A66AFF]" aria-hidden="true" />
        <label htmlFor={compact ? 'tts-speed-compact' : 'tts-speed'} className="whitespace-nowrap">
          Speed <span className="font-mono tabular-nums font-medium text-[#DCCBFA]">{settings.ttsSpeed.toFixed(1)}x</span>
        </label>
        <input
          id={compact ? 'tts-speed-compact' : 'tts-speed'}
          type="range"
          min="0.6"
          max="1.8"
          step="0.1"
          value={settings.ttsSpeed}
          onChange={(e) => updateSettings({ ttsSpeed: Number(e.target.value) })}
          className="w-20 accent-[#A66AFF]"
        />
      </div>

      {!compact && voices.length > 0 && (
        <select
          aria-label="Select speech voice"
          value={settings.ttsVoice}
          onChange={(e) => updateSettings({ ttsVoice: e.target.value })}
          className="ln-input max-w-[210px] truncate rounded-xl px-2.5 py-1.5 text-xs"
        >
          <option value="">Auto voice ({languageHint})</option>
          {voices.slice(0, 30).map((v) => (
            <option key={v.name} value={v.name}>
              {v.name} ({v.lang})
            </option>
          ))}
        </select>
      )}

      {sentences.length > 0 && (
        <span className="ml-auto font-mono text-xs tabular-nums text-[#AAA0BD]">
          {status === 'idle' ? `${sentences.length} sentences` : `${currentIdx + 1} / ${sentences.length}`}
        </span>
      )}
    </div>
  );
};
