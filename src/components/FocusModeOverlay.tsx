import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatTimerMMSS } from '../utils/learningLogic';

export const FocusModeOverlay: React.FC = () => {
  const { focusMode, setFocusMode, focusText, settings, updateSettings, logStudySession, notify } = useApp();
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [initialMinutes, setInitialMinutes] = useState(25);
  const [running, setRunning] = useState(false);
  const [widthClass, setWidthClass] = useState<'max-w-xl' | 'max-w-2xl' | 'max-w-4xl'>('max-w-2xl');
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (!focusMode || !running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          void logStudySession({
            mode: 'focus',
            topic: 'Focus Reading Session',
            durationMinutes: initialMinutes,
          });
          notify(`Focus session complete! Logged ${initialMinutes} minutes.`, 'success');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [focusMode, running, initialMinutes, logStudySession, notify]);

  useEffect(() => {
    if (!focusMode) {
      window.speechSynthesis?.cancel();
      setSpeaking(false);
    }
  }, [focusMode]);

  if (!focusMode) return null;

  const toggleSpeech = () => {
    if (!('speechSynthesis' in window)) {
      notify('Text-to-Speech is not supported in this browser.', 'error');
      return;
    }
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(focusText);
    utterance.rate = settings.ttsSpeed;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleClose = () => {
    const elapsed = Math.floor((initialMinutes * 60 - secondsLeft) / 60);
    if (elapsed >= 1) {
      void logStudySession({
        mode: 'focus',
        topic: 'Focus Reading Session',
        durationMinutes: elapsed,
      });
      notify(`Saved ${elapsed} minute${elapsed === 1 ? '' : 's'} of focus study time.`, 'success');
    }
    setRunning(false);
    setFocusMode(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto lernova-reader-surface"
      role="dialog"
      aria-modal="true"
      aria-label="Distraction-free Focus Reading Mode"
    >
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 bg-white/95 px-6 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
        <div className="flex items-center gap-4">
          <span className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            Focus Mode
          </span>
          <span className="font-mono text-sm font-medium text-indigo-600 dark:text-indigo-400 tabular-nums">
            {formatTimerMMSS(secondsLeft)}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setRunning((v) => !v)}
              aria-label={running ? 'Pause focus timer' : 'Start focus timer'}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 transition-colors"
            >
              {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {running ? 'Pause' : 'Start Timer'}
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setSecondsLeft(initialMinutes * 60);
              }}
              aria-label="Reset focus timer"
              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
          <select
            aria-label="Focus session length"
            value={initialMinutes}
            onChange={(e) => {
              const m = Number(e.target.value);
              setInitialMinutes(m);
              setSecondsLeft(m * 60);
              setRunning(false);
            }}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value={15}>15 min</option>
            <option value={25}>25 min</option>
            <option value={45}>45 min</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            {(['max-w-xl', 'max-w-2xl', 'max-w-4xl'] as const).map((cls, idx) => (
              <button
                key={cls}
                type="button"
                onClick={() => setWidthClass(cls)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  widthClass === cls
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-slate-100'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {idx === 0 ? 'Narrow' : idx === 1 ? 'Comfort' : 'Wide'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => updateSettings({ fontSize: Math.max(14, settings.fontSize - 2) })}
            aria-label="Decrease reading font size"
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold dark:border-slate-700"
          >
            A-
          </button>
          <button
            type="button"
            onClick={() => updateSettings({ fontSize: Math.min(26, settings.fontSize + 2) })}
            aria-label="Increase reading font size"
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold dark:border-slate-700"
          >
            A+
          </button>
          <button
            type="button"
            onClick={toggleSpeech}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            <Volume2 className="h-3.5 w-3.5" />
            {speaking ? 'Stop' : 'Read Aloud'}
          </button>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Exit Focus Mode"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            <X className="h-3.5 w-3.5" />
            Exit
          </button>
        </div>
      </div>

      <main className={`mx-auto px-6 py-12 md:py-16 ${widthClass}`}>
        <article className="whitespace-pre-wrap">{focusText || 'Open any simplified note or PDF passage and launch Focus Mode for distraction-free reading.'}</article>
      </main>
    </div>
  );
};
