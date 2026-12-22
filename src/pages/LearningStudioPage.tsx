import React, { useState } from 'react';
import { BookmarkPlus, Headphones, Loader2, Maximize2, Wand2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { aiApi } from '../lib/api';
import { LANGUAGE_OPTIONS, SAMPLE_COMPLEX_PASSAGES } from '../data/seedData';
import type { ComprehensionLevel, SimplifyResult } from '../types';
import { TTSPlayerBar } from '../components/TTSPlayerBar';

export const LearningStudioPage: React.FC = () => {
  const { profile, addNote, openInTTS, setFocusText, setFocusMode, logStudySession, isOnline, notify } = useApp();
  const [sourceText, setSourceText] = useState(SAMPLE_COMPLEX_PASSAGES[0].text);
  const [level, setLevel] = useState<ComprehensionLevel>('Beginner');
  const [language, setLanguage] = useState(profile.preferredLanguage || 'English');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<SimplifyResult | null>(null);

  const handleSimplify = async () => {
    const trimmed = sourceText.trim();
    if (trimmed.length < 10) {
      setError('Please enter at least 10 characters of educational text to simplify.');
      return;
    }
    if (!isOnline) {
      setError('Internet connection required to run Gemini AI Simplification. Your saved notes remain available offline.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const data = await aiApi.simplify({ text: trimmed, level, language });
      setResult(data);
      void logStudySession({
        mode: 'simplify',
        topic: data.title || 'Simplified Study Text',
        durationMinutes: Math.max(5, data.readingTimeMinutes || 5),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not simplify text. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fullResultText = result
    ? `${result.title}\n\nSummary: ${result.shortSummary}\n\n${result.explanation}\n\nReal-world examples:\n${result.realWorldExamples
        .map((e, i) => `${i + 1}. ${e}`)
        .join('\n')}\n\nKey Points:\n${result.keyPoints.map((k) => `- ${k}`).join('\n')}`
    : '';

  const handleSave = async () => {
    if (!result) return;
    await addNote({
      title: result.title,
      content: fullResultText,
      language,
      level,
      category: 'Simplified Notes',
      sourceType: 'simplify',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            AI Simplify Mode · Online required · Save results for offline reading
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-slate-950 dark:text-white">
            AI Learning Studio
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_COMPLEX_PASSAGES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => {
                setSourceText(sample.text);
                setError('');
                notify(`Loaded sample: ${sample.title}`, 'info');
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              {sample.title.split('&')[0].trim()}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Input Column */}
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-[#121826]">
          <div>
            <label htmlFor="studio-input" className="block text-sm font-semibold text-slate-900 dark:text-white">
              Original study text
            </label>
            <textarea
              id="studio-input"
              rows={9}
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              placeholder="Paste a textbook paragraph, lecture transcript, or complex article…"
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <p className="mt-1 text-right text-xs font-mono tabular-nums text-slate-400">
              {sourceText.length} characters
            </p>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Explanation level
            </span>
            <div className="mt-2 grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800" role="group" aria-label="Explanation level">
              {(['Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevel(lvl)}
                  aria-pressed={level === lvl}
                  className={`rounded-md py-2 text-xs font-semibold transition-colors ${
                    level === lvl
                      ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-950 dark:text-indigo-300'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="studio-lang" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Output language
            </label>
            <select
              id="studio-lang"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {LANGUAGE_OPTIONS.map((lang) => (
                <option key={lang.code} value={lang.name}>
                  {lang.name} ({lang.native})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => void handleSimplify()}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Wand2 className="h-4 w-4" aria-hidden="true" />}
            {loading ? 'Simplifying with Gemini…' : 'Simplify Content'}
          </button>

          {error && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs leading-relaxed text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
              {error}
            </div>
          )}
        </section>

        {/* Output Column */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-[#121826]">
          {loading ? (
            <div className="space-y-4 py-6" aria-busy="true" aria-label="Generating simplified explanation">
              <div className="h-6 w-2/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-16 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800/70" />
              <div className="h-28 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800/70" />
              <div className="h-20 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800/70" />
            </div>
          ) : !result ? (
            <div className="flex h-full min-h-[360px] flex-col items-center justify-center text-center">
              <Wand2 className="h-8 w-8 text-indigo-400" aria-hidden="true" />
              <h3 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-white">
                Ready to transform dense text
              </h3>
              <p className="mt-2 max-w-sm text-sm text-slate-600 dark:text-slate-400">
                Choose a comprehension level and language, then click Simplify Content to get a plain
                explanation, everyday examples, key takeaways, and step-by-step notes.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {level} · {language} · ~{result.readingTimeMinutes} min read
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold text-slate-950 dark:text-white">
                    {result.title}
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void handleSave()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    Save Offline
                  </button>
                  <button
                    type="button"
                    onClick={() => openInTTS(result.title, fullResultText)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                    Full Reader
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFocusText(fullResultText);
                      setFocusMode(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Focus
                  </button>
                </div>
              </div>

              <TTSPlayerBar text={`${result.shortSummary} ${result.explanation}`} languageHint={language} compact />

              <div className="lernova-reader-surface space-y-6 rounded-xl border border-slate-200/70 p-5 dark:border-slate-800">
                <div>
                  <h4 className="font-display text-sm font-semibold">Short Summary</h4>
                  <p className="mt-1.5">{result.shortSummary}</p>
                </div>

                <div>
                  <h4 className="font-display text-sm font-semibold">Plain-Language Explanation</h4>
                  <p className="mt-1.5 whitespace-pre-wrap">{result.explanation}</p>
                </div>

                <div>
                  <h4 className="font-display text-sm font-semibold">Step-by-Step Breakdown</h4>
                  <ol className="mt-2 list-decimal space-y-1.5 pl-5">
                    {result.stepByStep.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ol>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl bg-indigo-50/60 p-4 dark:bg-indigo-950/30">
                    <h4 className="font-display text-sm font-semibold text-indigo-900 dark:text-indigo-200">
                      Real-World Examples
                    </h4>
                    <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm">
                      {result.realWorldExamples.map((ex, idx) => (
                        <li key={idx}>{ex}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl bg-slate-100/80 p-4 dark:bg-slate-800/50">
                    <h4 className="font-display text-sm font-semibold">Key Takeaways</h4>
                    <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm">
                      {result.keyPoints.map((kp, idx) => (
                        <li key={idx}>{kp}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
