import React, { useState } from 'react';
import { ArrowLeftRight, BookmarkPlus, Headphones, Loader2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { aiApi } from '../lib/api';
import { LANGUAGE_OPTIONS } from '../data/seedData';
import type { TranslateResult } from '../types';
import { TTSPlayerBar } from '../components/TTSPlayerBar';

export const MultilingualPage: React.FC = () => {
  const { profile, addNote, openInTTS, isOnline } = useApp();
  const [sourceLanguage, setSourceLanguage] = useState('English');
  const [targetLanguage, setTargetLanguage] = useState(
    profile.preferredLanguage !== 'English' ? profile.preferredLanguage : 'Hindi',
  );
  const [text, setText] = useState(
    'Gravity is the invisible force of attraction between any two objects that have mass. It keeps planets orbiting the Sun and anchors our feet gently to the Earth.',
  );
  const [includeExplanation, setIncludeExplanation] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<TranslateResult | null>(null);

  const handleTranslate = async () => {
    if (text.trim().length < 2) {
      setError('Please enter text to translate.');
      return;
    }
    if (!isOnline) {
      setError('Internet connection required for multilingual Gemini translation.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await aiApi.translate({
        text: text.trim(),
        sourceLanguage,
        targetLanguage,
        includeExplanation,
      });
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Translation failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          10 supported languages · Vocabulary glossary · Pronunciation guidance
        </p>
        <h2 className="mt-1 font-display text-2xl font-bold text-slate-950 dark:text-white">
          Multilingual Learning Hub
        </h2>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#121826]">
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[160px]">
            <label htmlFor="source-lang" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              From
            </label>
            <select
              id="source-lang"
              value={sourceLanguage}
              onChange={(e) => setSourceLanguage(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="Auto-detect">Auto-detect</option>
              {LANGUAGE_OPTIONS.map((l) => (
                <option key={l.code} value={l.name}>{l.name} ({l.native})</option>
              ))}
            </select>
          </div>

          <button
            type="button"
            aria-label="Swap source and target language"
            onClick={() => {
              if (sourceLanguage === 'Auto-detect') return;
              const prevSource = sourceLanguage;
              setSourceLanguage(targetLanguage);
              setTargetLanguage(prevSource);
            }}
            className="rounded-lg border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>

          <div className="flex-1 min-w-[160px]">
            <label htmlFor="target-lang" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              To
            </label>
            <select
              id="target-lang"
              value={targetLanguage}
              onChange={(e) => setTargetLanguage(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              {LANGUAGE_OPTIONS.map((l) => (
                <option key={l.code} value={l.name}>{l.name} ({l.native})</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="translate-input" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Study text
            </label>
            <textarea
              id="translate-input"
              rows={7}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white p-3.5 text-sm leading-relaxed dark:border-slate-700 dark:bg-slate-950"
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={includeExplanation}
                  onChange={(e) => setIncludeExplanation(e.target.checked)}
                  className="rounded accent-indigo-600"
                />
                Include simple explanation & glossary
              </label>
              <button
                type="button"
                onClick={() => void handleTranslate()}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {loading ? 'Translating…' : 'Translate & Explain'}
              </button>
            </div>
          </div>

          <div className="flex flex-col rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {targetLanguage} translation
              </span>
              {result && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      void addNote({
                        title: `Translation (${targetLanguage})`,
                        content: `${result.translatedText}\n\n${result.simpleExplanation}`,
                        language: targetLanguage,
                        level: 'Beginner',
                        category: 'Multilingual',
                        sourceType: 'translate',
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700 hover:underline dark:text-indigo-400"
                  >
                    <BookmarkPlus className="h-3.5 w-3.5" /> Save
                  </button>
                  <button
                    type="button"
                    onClick={() => openInTTS(`${targetLanguage} Lesson`, result.translatedText)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700 hover:underline dark:text-indigo-400"
                  >
                    <Headphones className="h-3.5 w-3.5" /> Reader
                  </button>
                </div>
              )}
            </div>

            {error && (
              <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-700 dark:bg-red-950/40 dark:text-red-300">
                {error}
              </p>
            )}

            {result ? (
              <div className="mt-3 space-y-4">
                <p className="text-base leading-relaxed text-slate-950 dark:text-white whitespace-pre-wrap">
                  {result.translatedText}
                </p>
                <TTSPlayerBar text={result.translatedText} languageHint={targetLanguage} compact />
                {result.pronunciationTip && (
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    <strong>Pronunciation note:</strong> {result.pronunciationTip}
                  </p>
                )}
              </div>
            ) : (
              <p className="my-auto py-10 text-center text-sm text-slate-400">
                Your translated text and pronunciation tip will appear here.
              </p>
            )}
          </div>
        </div>
      </div>

      {result && (
        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#121826]">
            <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
              Simple Explanation
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {result.simpleExplanation}
            </p>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#121826]">
            <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
              Key Vocabulary Glossary
            </h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                    <th className="py-2 pr-3 font-medium">Term</th>
                    <th className="py-2 pr-3 font-medium">{targetLanguage}</th>
                    <th className="py-2 font-medium">Meaning</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {result.glossary.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-white">{item.term}</td>
                      <td className="py-2.5 pr-3 text-indigo-700 dark:text-indigo-400">{item.translatedTerm}</td>
                      <td className="py-2.5 text-slate-600 dark:text-slate-300">{item.meaning}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
