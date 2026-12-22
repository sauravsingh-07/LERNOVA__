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
      className="fixed inset-0 z-50 overflow-y-auto bg-[#0B0915] text-[#F3EEFC]"
      role="dialog"
      aria-modal="true"
      aria-label="Distraction-free Focus Reading Mode"
    >
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-4 border-b border-[#302642] bg-[#100E1C]/95 px-6 py-3 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <span className="font-display text-sm font-semibold text-[#F3EEFC]">Focus Mode</span>
          <span className="font-mono text-sm font-medium text-[#DCCBFA] tabular-nums">
            {formatTimerMMSS(secondsLeft)}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setRunning((v) => !v)}
              aria-label={running ? 'Pause focus timer' : 'Start focus timer'}
              className="ln-btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold"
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
              className="ln-btn-secondary rounded-xl p-1.5"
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
            className="ln-input rounded-xl px-2.5 py-1.5 text-xs"
          >
            <option value={15}>15 min</option>
            <option value={25}>25 min</option>
            <option value={45}>45 min</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-[#302642] bg-[#171326] p-1">
            {(['max-w-xl', 'max-w-2xl', 'max-w-4xl'] as const).map((cls, idx) => (
              <button
                key={cls}
                type="button"
                onClick={() => setWidthClass(cls)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  widthClass === cls ? 'bg-[#6935A5] text-[#F3EEFC]' : 'text-[#AAA0BD] hover:text-[#F3EEFC]'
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
            className="ln-btn-secondary rounded-xl px-2.5 py-1.5 text-xs font-semibold"
          >
            A-
          </button>
          <button
            type="button"
            onClick={() => updateSettings({ fontSize: Math.min(26, settings.fontSize + 2) })}
            aria-label="Increase reading font size"
            className="ln-btn-secondary rounded-xl px-2.5 py-1.5 text-xs font-semibold"
          >
            A+
          </button>
          <button
            type="button"
            onClick={toggleSpeech}
            className="ln-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium"
          >
            <Volume2 className="h-3.5 w-3.5" />
            {speaking ? 'Stop' : 'Read Aloud'}
          </button>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Exit Focus Mode"
            className="ln-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium"
          >
            <X className="h-3.5 w-3.5" />
            Exit
          </button>
        </div>
      </div>

      <main className={`mx-auto px-6 py-12 md:py-16 ${widthClass}`}>
        <article className="lernova-reader-surface whitespace-pre-wrap rounded-2xl border border-[#302642] p-8 shadow-2xl">
          {focusText || 'Open any simplified note or PDF passage and launch Focus Mode for distraction-free reading.'}
        </article>
      </main>
    </div>
  );
};
