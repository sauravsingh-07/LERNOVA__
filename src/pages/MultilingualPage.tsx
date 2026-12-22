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
      setError('Internet connection required for multilingual translation.');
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
        <p className="text-xs font-semibold uppercase tracking-wider text-[#A66AFF]">
          10 supported languages · Vocabulary glossary · Pronunciation guidance
        </p>
        <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#F3EEFC]">
          Multilingual Learning Hub
        </h2>
      </div>

      <div className="ln-card rounded-2xl p-6">
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[160px] flex-1">
            <label htmlFor="source-lang" className="block text-xs font-semibold text-[#DCCBFA]">
              From
            </label>
            <select
              id="source-lang"
              value={sourceLanguage}
              onChange={(e) => setSourceLanguage(e.target.value)}
              className="ln-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
            >
              <option value="Auto-detect" className="bg-[#12101F] text-[#F3EEFC]">Auto-detect</option>
              {LANGUAGE_OPTIONS.map((l) => (
                <option key={l.code} value={l.name} className="bg-[#12101F] text-[#F3EEFC]">
                  {l.name} ({l.native})
                </option>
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
            className="ln-btn-secondary rounded-xl p-2.5"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>

          <div className="min-w-[160px] flex-1">
            <label htmlFor="target-lang" className="block text-xs font-semibold text-[#DCCBFA]">
              To
            </label>
            <select
              id="target-lang"
              value={targetLanguage}
              onChange={(e) => setTargetLanguage(e.target.value)}
              className="ln-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
            >
              {LANGUAGE_OPTIONS.map((l) => (
                <option key={l.code} value={l.name} className="bg-[#12101F] text-[#F3EEFC]">
                  {l.name} ({l.native})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="translate-input" className="block text-xs font-semibold text-[#DCCBFA]">
              Study text
            </label>
            <textarea
              id="translate-input"
              rows={7}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="ln-input mt-1.5 w-full rounded-xl p-3.5 text-sm leading-relaxed"
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs text-[#AAA0BD]">
                <input
                  type="checkbox"
                  checked={includeExplanation}
                  onChange={(e) => setIncludeExplanation(e.target.checked)}
                  className="rounded accent-[#A66AFF]"
                />
                Include simple explanation &amp; glossary
              </label>
              <button
                type="button"
                onClick={() => void handleTranslate()}
                disabled={loading}
                className="ln-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {loading ? 'Translating…' : 'Translate & Explain'}
              </button>
            </div>
          </div>

          <div className="flex flex-col rounded-2xl border border-[#302642] bg-[#12101F] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#DCCBFA]">
                {targetLanguage} translation
              </span>
              {result && (
                <div className="flex gap-3">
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
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#A66AFF] hover:text-[#DCCBFA]"
                  >
                    <BookmarkPlus className="h-3.5 w-3.5" /> Save
                  </button>
                  <button
                    type="button"
                    onClick={() => openInTTS(`${targetLanguage} Lesson`, result.translatedText)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#A66AFF] hover:text-[#DCCBFA]"
                  >
                    <Headphones className="h-3.5 w-3.5" /> Reader
                  </button>
                </div>
              )}
            </div>

            {error && (
              <p role="alert" className="mt-3 rounded-xl border border-[#E2A8F0]/35 bg-[#2E1436] p-3 text-xs text-[#DCCBFA]">
                {error}
              </p>
            )}

            {result ? (
              <div className="mt-3 space-y-4">
                <p className="whitespace-pre-wrap text-base leading-relaxed text-[#F3EEFC]">
                  {result.translatedText}
                </p>
                <TTSPlayerBar text={result.translatedText} languageHint={targetLanguage} compact />
                {result.pronunciationTip && (
                  <p className="text-xs text-[#AAA0BD]">
                    <strong className="text-[#DCCBFA]">Pronunciation note:</strong> {result.pronunciationTip}
                  </p>
                )}
              </div>
            ) : (
              <p className="my-auto py-10 text-center text-sm text-[#AAA0BD]">
                Your translated text and pronunciation tip will appear here.
              </p>
            )}
          </div>
        </div>
      </div>

      {result && (
        <div className="grid gap-6 md:grid-cols-2">
          <section className="ln-card-elevated rounded-2xl p-6">
            <h3 className="font-display text-base font-semibold text-[#F3EEFC]">
              Simple Explanation
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#F3EEFC]/90">
              {result.simpleExplanation}
            </p>
          </section>

          <section className="ln-card rounded-2xl p-6">
            <h3 className="font-display text-base font-semibold text-[#F3EEFC]">
              Key Vocabulary Glossary
            </h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#302642] text-[#AAA0BD]">
                    <th className="py-2 pr-3 font-medium">Term</th>
                    <th className="py-2 pr-3 font-medium">{targetLanguage}</th>
                    <th className="py-2 font-medium">Meaning</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#302642]/70">
                  {result.glossary.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 pr-3 font-semibold text-[#F3EEFC]">{item.term}</td>
                      <td className="py-2.5 pr-3 text-[#A66AFF]">{item.translatedTerm}</td>
                      <td className="py-2.5 text-[#AAA0BD]">{item.meaning}</td>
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
