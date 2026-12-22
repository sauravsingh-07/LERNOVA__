import React, { useRef, useState } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { parseVoiceCommand } from '../utils/learningLogic';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  results: { 0: SpeechRecognitionResultLike };
}
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

export const VoiceNavButton: React.FC = () => {
  const { navigate, updateProfile, updateSettings, setFocusMode, focusMode, notify, ttsDraft, openInTTS } = useApp();
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const toggleVoice = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      notify('Voice navigation is not supported in this browser. Try Chrome or Edge.', 'error');
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 1;

      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript ?? '';
        const match = parseVoiceCommand(transcript);
        if (match.action === 'navigate' && match.page) {
          navigate(match.page);
          notify(`Voice: ${match.label}`, 'success');
        } else if (match.action === 'language' && match.language) {
          void updateProfile({ preferredLanguage: match.language });
          notify(`Voice: ${match.label}`, 'success');
        } else if (match.action === 'theme' && match.theme) {
          updateSettings({ theme: match.theme });
          notify(`Voice: ${match.label}`, 'success');
        } else if (match.action === 'focus') {
          setFocusMode(!focusMode);
          notify(`Voice: ${match.label}`, 'success');
        } else if (match.action === 'tts') {
          if (match.ttsAction === 'play') {
            openInTTS(ttsDraft.title, ttsDraft.text);
            notify('Voice: Opening reader for audio playback.', 'success');
          } else {
            window.speechSynthesis?.cancel();
            notify('Voice: Paused audio playback.', 'info');
          }
        } else {
          notify(match.label, 'info');
        }
      };

      rec.onerror = (event) => {
        setListening(false);
        if (event.error === 'not-allowed') {
          notify('Microphone permission was denied. Allow mic access to use voice navigation.', 'error');
        } else {
          notify('Could not hear a command. Please try again.', 'info');
        }
      };

      rec.onend = () => {
        setListening(false);
      };

      recognitionRef.current = rec;
      setListening(true);
      rec.start();
      notify('Listening… Try "Open dashboard", "Start a quiz", or "Switch to Hindi".', 'info');
    } catch {
      setListening(false);
      notify('Unable to start microphone right now.', 'error');
    }
  };

  return (
    <button
      type="button"
      onClick={toggleVoice}
      aria-label={listening ? 'Stop voice navigation' : 'Start voice navigation'}
      aria-pressed={listening}
      title="Voice navigation (say e.g. 'Open AI tutor', 'Start a quiz', 'Switch to Hindi')"
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
        listening
          ? 'border-indigo-500 bg-indigo-600 text-white'
          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
      }`}
    >
      {listening ? <MicOff className="h-3.5 w-3.5" aria-hidden="true" /> : <Mic className="h-3.5 w-3.5" aria-hidden="true" />}
      <span className="hidden sm:inline">{listening ? 'Listening…' : 'Voice'}</span>
    </button>
  );
};
