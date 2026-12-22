import React, { useMemo, useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { splitIntoSentences } from '../utils/learningLogic';
import { TTSPlayerBar } from '../components/TTSPlayerBar';
import { LANGUAGE_OPTIONS } from '../data/seedData';
import type { FontMode, ReaderBg } from '../types';

export const TTSReaderPage: React.FC = () => {
  const { ttsDraft, notes, settings, updateSettings, setFocusText, setFocusMode } = useApp();
  const [title, setTitle] = useState(ttsDraft.title);
  const [text, setText] = useState(ttsDraft.text);
  const [language, setLanguage] = useState('English');
  const [activeSentence, setActiveSentence] = useState(-1);

  const sentences = useMemo(() => splitIntoSentences(text), [text]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Works completely offline · Click any sentence to highlight
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-slate-950 dark:text-white">
            Text-to-Speech & Accessibility Reader
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            setFocusText(text);
            setFocusMode(true);
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
        >
          <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
          Open Focus Mode
        </button>
      </div>

      {/* Quick Accessibility Toolbar */}
      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800 dark:bg-[#121826]">
        <div>
          <label htmlFor="reader-font-select" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Font style
          </label>
          <select
            id="reader-font-select"
            value={settings.fontMode}
            onChange={(e) => updateSettings({ fontMode: e.target.value as FontMode })}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="standard">Standard (DM Sans)</option>
            <option value="dyslexia">Dyslexia-Friendly (Lexend)</option>
            <option value="hyperlegible">Low-Vision (Atkinson Hyperlegible)</option>
          </select>
        </div>

        <div>
          <label htmlFor="reader-size-range" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Text size: <span className="font-mono tabular-nums">{settings.fontSize}px</span>
          </label>
          <input
            id="reader-size-range"
            type="range"
            min="13"
            max="26"
            step="1"
            value={settings.fontSize}
            onChange={(e) => updateSettings({ fontSize: Number(e.target.value) })}
            className="mt-2 w-full accent-indigo-600"
          />
        </div>

        <div>
          <label htmlFor="reader-line-range" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Line spacing: <span className="font-mono tabular-nums">{settings.lineSpacing.toFixed(1)}</span>
          </label>
          <input
            id="reader-line-range"
            type="range"
            min="1.3"
            max="2.4"
            step="0.1"
            value={settings.lineSpacing}
            onChange={(e) => updateSettings({ lineSpacing: Number(e.target.value) })}
            className="mt-2 w-full accent-indigo-600"
          />
        </div>

        <div>
          <label htmlFor="reader-bg-select" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Paper tint
          </label>
          <select
            id="reader-bg-select"
            value={settings.readerBg}
            onChange={(e) => updateSettings({ readerBg: e.target.value as ReaderBg })}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="default">Neutral White / Slate</option>
            <option value="warm">Warm Cream</option>
            <option value="mint">Soft Mint</option>
            <option value="sky">Calm Sky</option>
            <option value="dark">Deep Dark</option>
          </select>
        </div>
      </div>

      {/* Audio Controls */}
      <TTSPlayerBar
        text={text}
        languageHint={language}
        onSentenceChange={(idx) => setActiveSentence(idx)}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5 dark:border-slate-800 dark:bg-[#121826]">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">Source Text</h3>
            <select
              aria-label="Language hint for speech voice"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
            >
              {LANGUAGE_OPTIONS.map((l) => (
                <option key={l.code} value={l.name}>{l.name}</option>
              ))}
            </select>
          </div>
          <input
            type="text"
            aria-label="Reading title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium dark:border-slate-700 dark:bg-slate-950"
          />
          <textarea
            aria-label="Text to read aloud"
            rows={10}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setActiveSentence(-1);
            }}
            className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm leading-relaxed dark:border-slate-700 dark:bg-slate-950"
          />
          {notes.length > 0 && (
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Load from saved notes:</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {notes.slice(0, 4).map((note) => (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => {
                      setTitle(note.title);
                      setText(note.content);
                      setLanguage(note.language);
                      setActiveSentence(-1);
                    }}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  >
                    {note.title}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Highlighting Reader Canvas */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-7 dark:border-slate-800 dark:bg-[#121826]">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Live Highlighting Reader — {title || 'Untitled'}
          </h3>
          <div className="lernova-reader-surface mt-4 min-h-[340px] rounded-xl border border-slate-200/80 p-6 dark:border-slate-800">
            {sentences.length === 0 ? (
              <p className="text-sm text-slate-400">Enter text on the left to start reading and highlighting.</p>
            ) : (
              <div className="space-y-2">
                {sentences.map((sentence, idx) => (
                  <span
                    key={idx}
                    onClick={() => setActiveSentence(idx)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveSentence(idx);
                      }
                    }}
                    className={`inline cursor-pointer rounded px-1 py-0.5 transition-colors ${
                      activeSentence === idx
                        ? 'bg-indigo-200/80 text-slate-950 dark:bg-indigo-500/40 dark:text-white'
                        : 'hover:bg-slate-200/50 dark:hover:bg-slate-700/40'
                    }`}
                  >
                    {sentence}{' '}
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
