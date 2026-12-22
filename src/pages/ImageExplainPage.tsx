import React, { useRef, useState } from 'react';
import { Eye, Loader2, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { aiApi } from '../lib/api';
import { LANGUAGE_OPTIONS, SAMPLE_DIAGRAM_IMAGE } from '../data/seedData';
import type { ComprehensionLevel, ImageExplainResult } from '../types';
import { TTSPlayerBar } from '../components/TTSPlayerBar';

export const ImageExplainPage: React.FC = () => {
  const { profile, isOnline, notify, logStudySession } = useApp();
  const [previewUrl, setPreviewUrl] = useState<string>(SAMPLE_DIAGRAM_IMAGE);
  const [imageBase64, setImageBase64] = useState<string>('');
  const [mimeType, setMimeType] = useState<'image/png' | 'image/jpeg' | 'image/webp' | 'image/gif'>('image/jpeg');
  const [question, setQuestion] = useState('');
  const [language, setLanguage] = useState(profile.preferredLanguage || 'English');
  const [level, setLevel] = useState<ComprehensionLevel>('Beginner');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<ImageExplainResult | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, WebP, or GIF).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      setPreviewUrl(dataUrl);
      setImageBase64(dataUrl);
      const validMime = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type)
        ? (file.type as 'image/png' | 'image/jpeg' | 'image/webp' | 'image/gif')
        : 'image/jpeg';
      setMimeType(validMime);
      setResult(null);
      setError('');
    };
    reader.readAsDataURL(file);
  };

  const resolveSampleToBase64 = async (url: string): Promise<{ b64: string; mime: 'image/jpeg' | 'image/png' }> => {
    const res = await fetch(url);
    const blob = await res.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        resolve({
          b64: String(reader.result),
          mime: blob.type === 'image/png' ? 'image/png' : 'image/jpeg',
        });
      };
      reader.onerror = () => reject(new Error('Could not read sample diagram image.'));
      reader.readAsDataURL(blob);
    });
  };

  const handleAnalyze = async () => {
    if (!isOnline) {
      setError('Internet connection required for Gemini image analysis.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      let b64 = imageBase64;
      let mime = mimeType;
      if (!b64) {
        const fetched = await resolveSampleToBase64(previewUrl);
        b64 = fetched.b64;
        mime = fetched.mime;
      }
      const data = await aiApi.explainImage({
        imageBase64: b64,
        mimeType: mime,
        question: question.trim() || undefined,
        language,
        level,
      });
      setResult(data);
      void logStudySession({ mode: 'image', topic: data.title || 'Diagram Analysis', durationMinutes: 5 });
      notify('Diagram analyzed with audio description ready.', 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze this image.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Visual AI understanding · Label extraction · Screen-reader audio description
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-slate-950 dark:text-white">
            Image-to-Explanation Tool
          </h2>
        </div>

        <div>
          <input
            ref={fileRef}
            id="image-upload-input"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={(e) => handleFileChange(e.target.files?.[0])}
            className="sr-only"
          />
          <label
            htmlFor="image-upload-input"
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            Upload Diagram / Photo
          </label>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5 dark:border-slate-800 dark:bg-[#121826]">
          <div className="aspect-[4/3] overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900">
            <img
              src={previewUrl}
              alt="Educational diagram ready for explanation"
              referrerPolicy="no-referrer"
              className="h-full w-full object-contain"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="img-level" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Level
              </label>
              <select
                id="img-level"
                value={level}
                onChange={(e) => setLevel(e.target.value as ComprehensionLevel)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label htmlFor="img-lang" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Language
              </label>
              <select
                id="img-lang"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
              >
                {LANGUAGE_OPTIONS.map((l) => (
                  <option key={l.code} value={l.name}>{l.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="img-question" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Optional question about this image
            </label>
            <input
              id="img-question"
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g. What does the blue arrow represent?"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          <button
            type="button"
            onClick={() => void handleAnalyze()}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Eye className="h-4 w-4" />}
            {loading ? 'Analyzing visual with Gemini…' : 'Explain This Image'}
          </button>

          {error && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </p>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-[#121826]">
          {loading ? (
            <div className="space-y-4 py-8" aria-busy="true">
              <div className="h-6 w-1/2 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-20 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800/70" />
              <div className="h-32 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800/70" />
            </div>
          ) : !result ? (
            <div className="flex h-full min-h-[340px] flex-col items-center justify-center text-center">
              <Eye className="h-8 w-8 text-indigo-400" aria-hidden="true" />
              <h3 className="mt-4 font-display text-lg font-semibold text-slate-900 dark:text-white">
                Turn any diagram into clear words and audio
              </h3>
              <p className="mt-2 max-w-sm text-sm text-slate-600 dark:text-slate-400">
                Try the loaded photosynthesis cross-section diagram or upload your own chart, slide, or
                hand-drawn sketch.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {level} explanation · {language}
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-slate-950 dark:text-white">
                  {result.title}
                </h3>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Accessible audio description
                </p>
                <TTSPlayerBar text={result.audioDescription} languageHint={language} compact />
                <p className="rounded-xl bg-indigo-50/60 p-3.5 text-xs leading-relaxed text-slate-700 dark:bg-indigo-950/30 dark:text-slate-300">
                  {result.audioDescription}
                </p>
              </div>

              <div>
                <h4 className="font-display text-sm font-semibold text-slate-950 dark:text-white">
                  Simple Explanation
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {result.simpleExplanation}
                </p>
              </div>

              <div>
                <h4 className="font-display text-sm font-semibold text-slate-950 dark:text-white">
                  Key Labels Identified
                </h4>
                <ul className="mt-2 divide-y divide-slate-100 dark:divide-slate-800">
                  {result.labels.map((item, idx) => (
                    <li key={idx} className="py-2.5 text-sm">
                      <span className="font-semibold text-indigo-700 dark:text-indigo-400">{item.label}:</span>{' '}
                      <span className="text-slate-700 dark:text-slate-300">{item.description}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-display text-sm font-semibold text-slate-950 dark:text-white">
                  Step-by-Step Visual Walkthrough
                </h4>
                <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm text-slate-700 dark:text-slate-300">
                  {result.stepByStep.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ol>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
