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
          <p className="text-xs font-semibold uppercase tracking-wider text-[#A66AFF]">
            Works completely offline · Click any sentence to highlight
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#F3EEFC]">
            Text-to-Speech &amp; Accessibility Reader
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            setFocusText(text);
            setFocusMode(true);
          }}
          className="ln-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
        >
          <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
          Open Focus Mode
        </button>
      </div>

      {/* Quick Accessibility Toolbar */}
      <div className="ln-card grid gap-4 rounded-2xl p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="reader-font-select" className="block text-xs font-medium text-[#DCCBFA]">
            Font style
          </label>
          <select
            id="reader-font-select"
            value={settings.fontMode}
            onChange={(e) => updateSettings({ fontMode: e.target.value as FontMode })}
            className="ln-input mt-1 w-full rounded-xl px-2.5 py-1.5 text-xs"
          >
            <option value="standard" className="bg-[#12101F] text-[#F3EEFC]">Standard (Plus Jakarta Sans)</option>
            <option value="dyslexia" className="bg-[#12101F] text-[#F3EEFC]">Dyslexia-Friendly (Lexend)</option>
            <option value="hyperlegible" className="bg-[#12101F] text-[#F3EEFC]">Low-Vision (Atkinson Hyperlegible)</option>
          </select>
        </div>

        <div>
          <label htmlFor="reader-size-range" className="block text-xs font-medium text-[#DCCBFA]">
            Text size: <span className="font-mono text-[#A66AFF] tabular-nums">{settings.fontSize}px</span>
          </label>
          <input
            id="reader-size-range"
            type="range"
            min="13"
            max="26"
            step="1"
            value={settings.fontSize}
            onChange={(e) => updateSettings({ fontSize: Number(e.target.value) })}
            className="mt-2 w-full accent-[#A66AFF]"
          />
        </div>

        <div>
          <label htmlFor="reader-line-range" className="block text-xs font-medium text-[#DCCBFA]">
            Line spacing: <span className="font-mono text-[#A66AFF] tabular-nums">{settings.lineSpacing.toFixed(1)}</span>
          </label>
          <input
            id="reader-line-range"
            type="range"
            min="1.3"
            max="2.4"
            step="0.1"
            value={settings.lineSpacing}
            onChange={(e) => updateSettings({ lineSpacing: Number(e.target.value) })}
            className="mt-2 w-full accent-[#A66AFF]"
          />
        </div>

        <div>
          <label htmlFor="reader-bg-select" className="block text-xs font-medium text-[#DCCBFA]">
            Reading surface tint
          </label>
          <select
            id="reader-bg-select"
            value={settings.readerBg}
            onChange={(e) => updateSettings({ readerBg: e.target.value as ReaderBg })}
            className="ln-input mt-1 w-full rounded-xl px-2.5 py-1.5 text-xs"
          >
            <option value="default" className="bg-[#12101F] text-[#F3EEFC]">Royal Slate</option>
            <option value="warm" className="bg-[#12101F] text-[#F3EEFC]">Warm Plum</option>
            <option value="mint" className="bg-[#12101F] text-[#F3EEFC]">Soft Dusk</option>
            <option value="sky" className="bg-[#12101F] text-[#F3EEFC]">Midnight Indigo</option>
            <option value="dark" className="bg-[#12101F] text-[#F3EEFC]">Deep Obsidian</option>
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
        <section className="ln-card space-y-4 rounded-2xl p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-[#F3EEFC]">Source Text</h3>
            <select
              aria-label="Language hint for speech voice"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="ln-input rounded-lg px-2 py-1 text-xs"
            >
              {LANGUAGE_OPTIONS.map((l) => (
                <option key={l.code} value={l.name} className="bg-[#12101F] text-[#F3EEFC]">
                  {l.name}
                </option>
              ))}
            </select>
          </div>
          <input
            type="text"
            aria-label="Reading title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="ln-input w-full rounded-xl px-3 py-2 text-sm font-medium"
          />
          <textarea
            aria-label="Text to read aloud"
            rows={10}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setActiveSentence(-1);
            }}
            className="ln-input w-full rounded-xl p-3 text-sm leading-relaxed"
          />
          {notes.length > 0 && (
            <div>
              <p className="text-xs font-medium text-[#AAA0BD]">Load from saved notes:</p>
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
                    className="rounded-lg border border-[#302642] bg-[#12101F] px-2.5 py-1 text-xs text-[#DCCBFA] transition-colors hover:border-[#A66AFF]/45 hover:bg-[#261A3D]"
                  >
                    {note.title}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Highlighting Reader Canvas */}
        <section className="ln-card-elevated rounded-2xl p-5 lg:col-span-7">
          <h3 className="font-display text-sm font-semibold text-[#F3EEFC]">
            Live Highlighting Reader — {title || 'Untitled'}
          </h3>
          <div className="lernova-reader-surface mt-4 min-h-[340px] rounded-2xl border border-[#302642] p-6">
            {sentences.length === 0 ? (
              <p className="text-sm text-[#AAA0BD]">Enter text on the left to start reading and highlighting.</p>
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
                    className={`inline cursor-pointer rounded-md px-1 py-0.5 transition-colors ${
                      activeSentence === idx
                        ? 'bg-[#6935A5]/70 text-[#F3EEFC] ring-1 ring-[#DCCBFA]/40'
                        : 'hover:bg-[#261A3D]/80'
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
