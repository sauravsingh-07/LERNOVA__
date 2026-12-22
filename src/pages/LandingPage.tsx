import React from 'react';
import {
  ArrowRight,
  BookOpen,
  FileText,
  Globe,
  Headphones,
  Image as ImageIcon,
  Layers,
  ListChecks,
  MessageSquare,
  Mic,
  WifiOff,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  AUDIO_FEATURE_IMAGE,
  HERO_IMAGE,
  LANGUAGE_OPTIONS,
  MULTILINGUAL_FEATURE_IMAGE,
  SAMPLE_TESTIMONIALS,
} from '../data/seedData';
import type { PageId } from '../types';

const PLATFORM_TOOLS: Array<{
  num: string;
  title: string;
  description: string;
  page: PageId;
  icon: React.FC<{ className?: string }>;
  meta: string;
}> = [
  {
    num: '01',
    title: 'AI Learning Studio & Simplify Mode',
    description:
      'Turn dense textbook paragraphs into Beginner, Intermediate, or Advanced explanations with everyday examples, key points, and step-by-step breakdowns.',
    page: 'studio',
    icon: Layers,
    meta: '3 levels · Summaries & examples',
  },
  {
    num: '02',
    title: 'Ask Your PDF Tutor',
    description:
      'Upload multi-page PDFs or notes to extract chapters, cite exact page references, and ask follow-up questions grounded strictly in your document.',
    page: 'pdf',
    icon: FileText,
    meta: 'PDF.js reader · Source citations',
  },
  {
    num: '03',
    title: 'Text-to-Speech Reader',
    description:
      'Listen to any lesson or uploaded document with adjustable speed, voice selection, paragraph clicking, and real-time sentence highlighting.',
    page: 'tts',
    icon: Headphones,
    meta: 'Web Speech API · Offline ready',
  },
  {
    num: '04',
    title: 'Multilingual Learning Hub',
    description:
      'Study seamlessly in English, Hindi, Telugu, Bengali, Tamil, Spanish, French, and more with contextual translations and vocabulary glossaries.',
    page: 'multilingual',
    icon: Globe,
    meta: '10 languages · Glossary terms',
  },
  {
    num: '05',
    title: 'Smart Quiz Center',
    description:
      'Generate easy, medium, or hard multiple-choice quizzes from your notes with instant explanations, topic accuracy, and history tracking.',
    page: 'quiz',
    icon: ListChecks,
    meta: 'Adaptive difficulty · Score logs',
  },
  {
    num: '06',
    title: 'Image-to-Explanation',
    description:
      'Upload diagrams, charts, or textbook illustrations to receive plain explanations, identified labels, and screen-reader audio descriptions.',
    page: 'image',
    icon: ImageIcon,
    meta: 'Vision AI · Audio descriptions',
  },
];

export const LandingPage: React.FC = () => {
  const { navigate, enterGuestMode } = useApp();

  return (
    <div className="min-h-screen bg-[#F8F9FC] text-slate-900 dark:bg-[#0B0F1A] dark:text-slate-100">
      <a href="#main-content" className="skip-to-main">
        Skip to main content
      </a>

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur dark:border-slate-800/80 dark:bg-[#0B0F1A]/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-lg font-extrabold tracking-tight text-indigo-700 dark:text-indigo-400 whitespace-nowrap shrink-0"
          >
            LERNOVA
          </a>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#features" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              How It Works
            </a>
            <a href="#languages" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Languages
            </a>
            <a href="#accessibility" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Accessibility
            </a>
          </nav>

          <button
            type="button"
            onClick={() => navigate('auth')}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0"
          >
            Start Learning Free
          </button>
        </div>
      </header>

      <main id="top">
        {/* Hero Split */}
        <section id="main-content" className="border-b border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-[#0E1422]">
          <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 lg:grid-cols-12 lg:items-stretch lg:py-24">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-sm font-medium text-indigo-700 dark:text-indigo-400">
                Learn Without Limits · Inclusive AI Learning Platform
              </p>
              <h1 className="mt-4 font-display text-[clamp(2.25rem,4.1vw,3.5rem)] font-bold leading-[1.08] tracking-tight text-slate-950 dark:text-white text-balance">
                Learning Without Limits. Knowledge Without Barriers.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 md:text-lg">
                Experience a smarter and more accessible way to learn with AI-powered explanations,
                multilingual support, audio learning, and personalized education.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={enterGuestMode}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0"
                >
                  Start Learning Free
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <a
                  href="#features"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  Explore Features
                </a>
              </div>

              <div className="mt-10 grid grid-cols-3 gap-6 border-t border-slate-200 pt-6 dark:border-slate-800">
                <div>
                  <p className="font-display text-2xl font-bold text-slate-950 dark:text-white tabular-nums">10+</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Study languages</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-slate-950 dark:text-white tabular-nums">3</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Reading levels</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-slate-950 dark:text-white tabular-nums">WCAG</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">AA accessible design</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[300px] overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-indigo-100 via-blue-50 to-slate-100 dark:border-slate-800 dark:from-indigo-950 dark:via-slate-900 dark:to-slate-950">
                <img
                  src={HERO_IMAGE}
                  alt="Student wearing wireless headphones studying on a laptop beside an open notebook in a sunlit modern library"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Core Platform Tools — Asymmetric Editorial Grid */}
        <section id="features" className="mx-auto max-w-7xl px-6 py-20 lg:py-24">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-indigo-700 dark:text-indigo-400">Platform Capabilities</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl text-balance">
              Every tool designed around how real learners read, listen, and retain
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {PLATFORM_TOOLS.map((tool) => {
              const Icon = tool.icon;
              return (
                <article
                  key={tool.num}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-[#121826]"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono tabular-nums">{tool.num}.</span>
                      <Icon className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-semibold text-slate-950 dark:text-white">
                      {tool.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {tool.description}
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                    <span className="text-xs text-slate-500 dark:text-slate-400">{tool.meta}</span>
                    <button
                      type="button"
                      onClick={() => navigate(tool.page)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 whitespace-nowrap"
                    >
                      Open
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Feature Spotlights (Asymmetric Media Splits) */}
          <div className="mt-16 grid gap-8 lg:grid-cols-2">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#121826]">
              <div className="aspect-[4/3] w-full bg-slate-100 dark:bg-slate-900">
                <img
                  src={AUDIO_FEATURE_IMAGE}
                  alt="Over-ear headphones resting on an open textbook beside a tablet displaying structured notes"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>
              <div className="p-6">
                <p className="text-xs text-slate-500 dark:text-slate-400">Audio & Accessibility Reader</p>
                <h3 className="mt-2 font-display text-xl font-semibold text-slate-950 dark:text-white">
                  Read along with live sentence highlighting and voice control
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Switch between standard, Lexend dyslexia-friendly, and Atkinson Hyperlegible typefaces,
                  adjust line and letter spacing, tint reading surfaces, or navigate hands-free by voice.
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#121826]">
              <div className="aspect-[4/3] w-full bg-slate-100 dark:bg-slate-900">
                <img
                  src={MULTILINGUAL_FEATURE_IMAGE}
                  alt="Diverse university students collaborating around a study table with laptops and notebooks"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>
              <div className="p-6">
                <p className="text-xs text-slate-500 dark:text-slate-400">Multilingual Hub & AI Study Buddy</p>
                <h3 className="mt-2 font-display text-xl font-semibold text-slate-950 dark:text-white">
                  Understand complex topics in your preferred language first
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Ask follow-up questions with hints-first tutoring that builds real comprehension
                  instead of dumping raw answers, paired with instant vocabulary glossaries.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="border-y border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-[#0E1422]">
          <div className="mx-auto max-w-7xl px-6 py-20">
            <div className="max-w-xl">
              <p className="text-sm font-medium text-indigo-700 dark:text-indigo-400">How Lernova Works</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
                Three clear steps from textbook to mastery
              </h2>
            </div>
            <div className="mt-12 grid gap-10 md:grid-cols-3">
              {[
                {
                  step: '01. Bring your material',
                  body: 'Paste lecture notes, upload a text-based PDF, or add a photo of a science diagram or chart.',
                },
                {
                  step: '02. Adapt format & language',
                  body: 'Simplify at Beginner, Intermediate, or Advanced depth, translate into your preferred language, or tune font spacing.',
                },
                {
                  step: '03. Listen, question & practice',
                  body: 'Hear it read aloud with sentence highlights, ask the AI tutor with hints first, and verify retention with generated quizzes.',
                },
              ].map((item) => (
                <div key={item.step} className="border-t border-slate-200 pt-6 dark:border-slate-800">
                  <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">{item.step}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Accessibility & Why Choose Lernova */}
        <section id="accessibility" className="mx-auto max-w-7xl px-6 py-20">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-sm font-medium text-indigo-700 dark:text-indigo-400">Accessibility First</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
                Inclusive defaults built directly into every screen
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Accessibility is not an afterthought or plugin. Every view honors keyboard navigation,
                visible focus rings, semantic landmarks, screen-reader labels, and customizable typography.
              </p>
              <button
                type="button"
                onClick={() => navigate('settings')}
                className="mt-6 inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Try Accessibility Settings
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
              {[
                {
                  icon: BookOpen,
                  title: 'Dyslexia & Low-Vision Reading',
                  text: 'Switch to Lexend or Atkinson Hyperlegible fonts, adjust font size (12px–28px), line spacing, letter spacing, and soft tinted reading papers.',
                },
                {
                  icon: Mic,
                  title: 'Voice Command Navigation',
                  text: 'Use supported browser speech recognition to open the dashboard, switch languages, start a quiz, or launch Focus Mode hands-free.',
                },
                {
                  icon: MessageSquare,
                  title: 'Hints-First AI Tutoring',
                  text: 'Our Study Buddy guides students step by step with gentle prompts before sharing final answers, supporting deeper comprehension.',
                },
                {
                  icon: WifiOff,
                  title: 'Offline Reading & Sync',
                  text: 'Save simplified notes and documents into IndexedDB for offline access, automatically syncing updates when your connection returns.',
                },
              ].map((benefit) => {
                const Icon = benefit.icon;
                return (
                  <div
                    key={benefit.title}
                    className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#121826]"
                  >
                    <Icon className="h-5 w-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                    <h3 className="mt-4 font-display text-base font-semibold text-slate-950 dark:text-white">
                      {benefit.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {benefit.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Supported Languages */}
        <section id="languages" className="border-y border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-[#0E1422]">
          <div className="mx-auto max-w-7xl px-6 py-20">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="text-sm font-medium text-indigo-700 dark:text-indigo-400">Multilingual Access</p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
                  Learn in the language you think in
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('multilingual')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-700 hover:text-indigo-800 dark:text-indigo-400 whitespace-nowrap"
              >
                Open Multilingual Hub
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
              {LANGUAGE_OPTIONS.map((lang) => (
                <div
                  key={lang.code}
                  className="rounded-xl border border-slate-200 bg-[#F8F9FC] p-4 dark:border-slate-800 dark:bg-[#121826]"
                >
                  <p className="font-display text-lg font-semibold text-slate-950 dark:text-white">{lang.native}</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {lang.name} · {lang.region}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Sample Testimonials (Clearly Labeled) */}
        <section className="mx-auto max-w-7xl px-6 py-20">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-indigo-700 dark:text-indigo-400">Sample Learner Stories</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
              Illustrative outcomes from accessible study workflows
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {SAMPLE_TESTIMONIALS.map((item) => (
              <blockquote
                key={item.name}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#121826]"
              >
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">“{item.quote}”</p>
                <footer className="mt-6 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <p className="text-sm font-semibold text-slate-950 dark:text-white">{item.name}</p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{item.role}</p>
                  <p className="mt-2 text-xs font-medium text-indigo-700 dark:text-indigo-400">{item.outcome}</p>
                </footer>
              </blockquote>
            ))}
          </div>

          {/* Closing Conversion CTA */}
          <div className="mt-20 rounded-2xl bg-indigo-700 px-8 py-14 text-center text-white dark:bg-indigo-900">
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl text-balance">
              Start studying at your pace, in your format
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm text-indigo-100 sm:text-base">
              Open the workspace immediately in guest mode or sign in with Google to save your notes,
              uploaded PDFs, quizzes, and accessibility settings across devices.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <button
                type="button"
                onClick={enterGuestMode}
                className="rounded-lg bg-white px-6 py-3 text-sm font-semibold text-indigo-800 hover:bg-indigo-50 transition-colors"
              >
                Open Student Dashboard
              </button>
              <button
                type="button"
                onClick={() => navigate('auth')}
                className="rounded-lg border border-indigo-400 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-600 transition-colors"
              >
                Sign In with Google
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0B0F1A]">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 md:grid-cols-4">
          <div className="md:col-span-2">
            <p className="font-display text-base font-extrabold tracking-tight text-indigo-700 dark:text-indigo-400">
              LERNOVA
            </p>
            <p className="mt-2 max-w-sm text-sm text-slate-600 dark:text-slate-400">
              Making quality education accessible to everyone, everywhere. Learn Without Limits.
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">Learning Tools</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><button type="button" onClick={() => navigate('studio')} className="hover:text-indigo-700 dark:hover:text-indigo-400">AI Learning Studio</button></li>
              <li><button type="button" onClick={() => navigate('pdf')} className="hover:text-indigo-700 dark:hover:text-indigo-400">Ask Your PDF</button></li>
              <li><button type="button" onClick={() => navigate('quiz')} className="hover:text-indigo-700 dark:hover:text-indigo-400">Smart Quiz Center</button></li>
              <li><button type="button" onClick={() => navigate('image')} className="hover:text-indigo-700 dark:hover:text-indigo-400">Image-to-Explanation</button></li>
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">Connect</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><a href="mailto:hello@lernova.edu" className="hover:text-indigo-700 dark:hover:text-indigo-400">hello@lernova.edu</a></li>
              <li><button type="button" onClick={() => navigate('settings')} className="hover:text-indigo-700 dark:hover:text-indigo-400">Accessibility Settings</button></li>
              <li><button type="button" onClick={() => navigate('dashboard')} className="hover:text-indigo-700 dark:hover:text-indigo-400">Student Dashboard</button></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-200 px-6 py-5 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          © 2026 LERNOVA. Built for inclusive, accessible learning.
        </div>
      </footer>
    </div>
  );
};
