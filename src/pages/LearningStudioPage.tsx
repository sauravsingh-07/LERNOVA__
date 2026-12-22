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
      setError('Internet connection required to run AI Simplification. Your saved notes remain available offline.');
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
          <p className="text-xs font-semibold uppercase tracking-wider text-[#A66AFF]">
            AI Simplify Mode · Online required · Save results for offline reading
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#F3EEFC]">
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
              className="ln-btn-secondary whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-medium"
            >
              {sample.title.split('&')[0].trim()}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Input Column */}
        <section className="ln-card space-y-4 rounded-2xl p-6 lg:col-span-5">
          <div>
            <label htmlFor="studio-input" className="block text-sm font-semibold text-[#F3EEFC]">
              Original study text
            </label>
            <textarea
              id="studio-input"
              rows={9}
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              placeholder="Paste a textbook paragraph, lecture transcript, or complex article…"
              className="ln-input mt-2 w-full rounded-xl p-3.5 text-sm leading-relaxed"
            />
            <p className="mt-1 text-right font-mono text-xs text-[#AAA0BD] tabular-nums">
              {sourceText.length} characters
            </p>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#DCCBFA]">
              Explanation level
            </span>
            <div
              className="mt-2 grid grid-cols-3 gap-1 rounded-xl border border-[#302642] bg-[#12101F] p-1"
              role="group"
              aria-label="Explanation level"
            >
              {(['Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevel(lvl)}
                  aria-pressed={level === lvl}
                  className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                    level === lvl
                      ? 'bg-gradient-to-br from-[#6935A5] to-[#54227F] text-[#F3EEFC] shadow-sm ring-1 ring-[#DCCBFA]/30'
                      : 'text-[#AAA0BD] hover:text-[#F3EEFC]'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="studio-lang" className="block text-xs font-semibold text-[#DCCBFA]">
              Output language
            </label>
            <select
              id="studio-lang"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="ln-input mt-1.5 w-full rounded-xl px-3 py-2 text-sm"
            >
              {LANGUAGE_OPTIONS.map((lang) => (
                <option key={lang.code} value={lang.name} className="bg-[#12101F] text-[#F3EEFC]">
                  {lang.name} ({lang.native})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => void handleSimplify()}
            disabled={loading}
            className="ln-btn-primary flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Wand2 className="h-4 w-4" aria-hidden="true" />}
            {loading ? 'Simplifying…' : 'Simplify Content'}
          </button>

          {error && (
            <div role="alert" className="rounded-xl border border-[#E2A8F0]/35 bg-[#2E1436] p-3.5 text-xs leading-relaxed text-[#DCCBFA]">
              {error}
            </div>
          )}
        </section>

        {/* Output Column */}
        <section className="ln-card-elevated rounded-2xl p-6 lg:col-span-7">
          {loading ? (
            <div className="space-y-4 py-6" aria-busy="true" aria-label="Generating simplified explanation">
              <div className="h-6 w-2/3 animate-pulse rounded-lg bg-[#261A3D]" />
              <div className="h-16 w-full animate-pulse rounded-xl bg-[#261A3D]/70" />
              <div className="h-28 w-full animate-pulse rounded-xl bg-[#261A3D]/70" />
              <div className="h-20 w-full animate-pulse rounded-xl bg-[#261A3D]/70" />
            </div>
          ) : !result ? (
            <div className="flex h-full min-h-[360px] flex-col items-center justify-center text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#A66AFF]/30 bg-[#261A3D] text-[#A66AFF]">
                <Wand2 className="h-7 w-7" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold text-[#F3EEFC]">
                Ready to transform dense text
              </h3>
              <p className="mt-2 max-w-sm text-sm text-[#AAA0BD]">
                Choose a comprehension level and language, then click Simplify Content to get a plain
                explanation, everyday examples, key takeaways, and step-by-step notes.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#302642] pb-4">
                <div>
                  <p className="text-xs font-medium text-[#A66AFF]">
                    {level} · {language} · ~{result.readingTimeMinutes} min read
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold text-[#F3EEFC]">
                    {result.title}
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void handleSave()}
                    className="ln-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium"
                  >
                    <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    Save Offline
                  </button>
                  <button
                    type="button"
                    onClick={() => openInTTS(result.title, fullResultText)}
                    className="ln-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium"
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
                    className="ln-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium"
                  >
                    <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Focus
                  </button>
                </div>
              </div>

              <TTSPlayerBar text={`${result.shortSummary} ${result.explanation}`} languageHint={language} compact />

              <div className="lernova-reader-surface space-y-6 rounded-2xl border border-[#302642] p-5">
                <div>
                  <h4 className="font-display text-sm font-semibold text-[#DCCBFA]">Short Summary</h4>
                  <p className="mt-1.5">{result.shortSummary}</p>
                </div>

                <div>
                  <h4 className="font-display text-sm font-semibold text-[#DCCBFA]">Plain-Language Explanation</h4>
                  <p className="mt-1.5 whitespace-pre-wrap">{result.explanation}</p>
                </div>

                <div>
                  <h4 className="font-display text-sm font-semibold text-[#DCCBFA]">Step-by-Step Breakdown</h4>
                  <ol className="mt-2 list-decimal space-y-1.5 pl-5">
                    {result.stepByStep.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ol>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl border border-[#A66AFF]/25 bg-[#261A3D]/80 p-4">
                    <h4 className="font-display text-sm font-semibold text-[#DCCBFA]">
                      Real-World Examples
                    </h4>
                    <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm text-[#F3EEFC]/90">
                      {result.realWorldExamples.map((ex, idx) => (
                        <li key={idx}>{ex}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl border border-[#302642] bg-[#12101F]/80 p-4">
                    <h4 className="font-display text-sm font-semibold text-[#DCCBFA]">Key Takeaways</h4>
                    <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm text-[#F3EEFC]/90">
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
