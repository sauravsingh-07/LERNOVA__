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
  Sparkles,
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
  featured?: boolean;
}> = [
  {
    num: '01',
    title: 'AI Learning Studio & Simplify Mode',
    description:
      'Turn dense textbook paragraphs into Beginner, Intermediate, or Advanced explanations with everyday examples, key points, and step-by-step breakdowns.',
    page: 'studio',
    icon: Layers,
    meta: '3 levels · Summaries & examples',
    featured: true,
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
    featured: true,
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
    <div className="relative min-h-screen overflow-x-clip bg-[#0B0915] text-[#F3EEFC]">
      <a href="#main-content" className="skip-to-main">
        Skip to main content
      </a>

      {/* Soft Ambient Violet Glows */}
      <div
        aria-hidden="true"
        className="ln-ambient-glow pointer-events-none fixed -top-48 left-1/4 h-[520px] w-[520px] rounded-full opacity-70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="ln-ambient-glow pointer-events-none fixed top-1/3 -right-40 h-[460px] w-[460px] rounded-full opacity-50 blur-3xl"
      />

      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#302642]/80 bg-[#100E1C]/88 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#A66AFF] via-[#6935A5] to-[#54227F] text-[#F3EEFC] shadow-[0_6px_18px_-6px_rgba(166,106,255,0.7)]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-extrabold tracking-tight text-[#F3EEFC]">
              LERNOVA
            </span>
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 text-sm font-medium text-[#AAA0BD] md:flex"
          >
            <a href="#features" className="shrink-0 whitespace-nowrap transition-colors hover:text-[#DCCBFA]">
              Features
            </a>
            <a href="#how-it-works" className="shrink-0 whitespace-nowrap transition-colors hover:text-[#DCCBFA]">
              How It Works
            </a>
            <a href="#languages" className="shrink-0 whitespace-nowrap transition-colors hover:text-[#DCCBFA]">
              Languages
            </a>
            <a href="#accessibility" className="shrink-0 whitespace-nowrap transition-colors hover:text-[#DCCBFA]">
              Accessibility
            </a>
          </nav>

          <button
            type="button"
            onClick={() => navigate('auth')}
            className="ln-btn-primary shrink-0 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold"
          >
            Start Learning Free
          </button>
        </div>
      </header>

      <main id="top" className="relative z-10">
        {/* Hero Split */}
        <section id="main-content" className="border-b border-[#302642]/70 bg-[#12101F]/55">
          <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 lg:grid-cols-12 lg:items-stretch lg:py-24">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-sm font-semibold tracking-wide text-[#A66AFF]">
                Learn Without Limits · Inclusive AI Learning Platform
              </p>
              <h1 className="mt-4 font-display text-[clamp(2.25rem,4.1vw,3.55rem)] font-bold leading-[1.08] tracking-tight text-[#F3EEFC] text-balance">
                Learning Without Limits. Knowledge Without Barriers.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#AAA0BD] md:text-lg">
                Experience a smarter and more accessible way to learn with AI-powered explanations,
                multilingual support, audio learning, and personalized education.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={enterGuestMode}
                  className="ln-btn-primary inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-6 py-3 text-sm font-semibold"
                >
                  Start Learning Free
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <a
                  href="#features"
                  className="ln-btn-secondary inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-6 py-3 text-sm font-semibold"
                >
                  Explore Features
                </a>
              </div>

              <div className="mt-10 grid grid-cols-3 gap-6 border-t border-[#302642] pt-6">
                <div>
                  <p className="font-display text-2xl font-bold text-[#DCCBFA] tabular-nums">10+</p>
                  <p className="mt-1 text-xs text-[#AAA0BD]">Study languages</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-[#DCCBFA] tabular-nums">3</p>
                  <p className="mt-1 text-xs text-[#AAA0BD]">Reading levels</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-[#DCCBFA] tabular-nums">WCAG</p>
                  <p className="mt-1 text-xs text-[#AAA0BD]">AA accessible design</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="ln-card-elevated relative h-full min-h-[320px] overflow-hidden rounded-3xl p-2">
                <div className="relative h-full w-full overflow-hidden rounded-2xl bg-[#171326]">
                  <img
                    src={HERO_IMAGE}
                    alt="Student wearing wireless headphones studying on a laptop beside an open notebook in a modern library"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover opacity-90"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0915]/85 via-[#261A3D]/20 to-transparent"
                  />
                  <div className="absolute right-5 bottom-5 left-5 rounded-2xl border border-[#DCCBFA]/20 bg-[#100E1C]/82 p-4 backdrop-blur-md">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-medium text-[#A66AFF]">Adaptive Study Flow</p>
                        <p className="mt-0.5 text-sm font-semibold text-[#F3EEFC]">
                          Simplify, listen, translate, and practice from one workspace
                        </p>
                      </div>
                      <span className="shrink-0 rounded-lg bg-[#261A3D] px-2.5 py-1 font-mono text-xs text-[#DCCBFA] tabular-nums">
                        3× faster
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Core Platform Tools */}
        <section id="features" className="mx-auto max-w-7xl px-6 py-20 lg:py-24">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#A66AFF]">Platform Capabilities</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F3EEFC] sm:text-4xl text-balance">
              Every tool designed around how real learners read, listen, and retain
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {PLATFORM_TOOLS.map((tool) => {
              const Icon = tool.icon;
              return (
                <article
                  key={tool.num}
                  className={`${
                    tool.featured ? 'ln-card-gradient' : 'ln-card'
                  } group flex flex-col justify-between rounded-2xl p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#A66AFF]/45 hover:shadow-[0_18px_40px_-18px_rgba(166,106,255,0.38)]`}
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-[#DCCBFA]/80">
                      <span className="font-mono tabular-nums">{tool.num}.</span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DCCBFA]/20 bg-[#261A3D]/80 text-[#DCCBFA]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-lg font-semibold text-[#F3EEFC]">
                      {tool.title}
                    </h3>
                    <p
                      className={`mt-2 text-sm leading-relaxed ${
                        tool.featured ? 'text-[#F3EEFC]/85' : 'text-[#AAA0BD]'
                      }`}
                    >
                      {tool.description}
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-[#DCCBFA]/15 pt-4">
                    <span className={`text-xs ${tool.featured ? 'text-[#DCCBFA]/85' : 'text-[#AAA0BD]'}`}>
                      {tool.meta}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate(tool.page)}
                      className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-[#DCCBFA] transition-colors hover:text-[#F3EEFC]"
                    >
                      Open
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Feature Spotlights */}
          <div className="mt-16 grid gap-8 lg:grid-cols-2">
            <div className="ln-card overflow-hidden rounded-3xl transition-colors hover:border-[#A66AFF]/40">
              <div className="relative aspect-[4/3] w-full bg-[#12101F]">
                <img
                  src={AUDIO_FEATURE_IMAGE}
                  alt="Over-ear headphones resting on an open textbook beside a tablet displaying structured notes"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover opacity-88"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#171326] via-transparent to-transparent"
                />
              </div>
              <div className="p-6">
                <p className="text-xs font-medium text-[#A66AFF]">Audio & Accessibility Reader</p>
                <h3 className="mt-2 font-display text-xl font-semibold text-[#F3EEFC]">
                  Read along with live sentence highlighting and voice control
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#AAA0BD]">
                  Switch between Plus Jakarta Sans, Lexend dyslexia-friendly, and Atkinson Hyperlegible typefaces,
                  adjust line and letter spacing, tint reading surfaces, or navigate hands-free by voice.
                </p>
              </div>
            </div>

            <div className="ln-card overflow-hidden rounded-3xl transition-colors hover:border-[#A66AFF]/40">
              <div className="relative aspect-[4/3] w-full bg-[#12101F]">
                <img
                  src={MULTILINGUAL_FEATURE_IMAGE}
                  alt="Diverse university students collaborating around a study table with laptops and notebooks"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover opacity-88"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#171326] via-transparent to-transparent"
                />
              </div>
              <div className="p-6">
                <p className="text-xs font-medium text-[#A66AFF]">Multilingual Hub & AI Study Buddy</p>
                <h3 className="mt-2 font-display text-xl font-semibold text-[#F3EEFC]">
                  Understand complex topics in your preferred language first
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#AAA0BD]">
                  Ask follow-up questions with hints-first tutoring that builds real comprehension
                  instead of dumping raw answers, paired with instant vocabulary glossaries.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="border-y border-[#302642]/70 bg-[#12101F]/70">
          <div className="mx-auto max-w-7xl px-6 py-20">
            <div className="max-w-xl">
              <p className="text-sm font-semibold text-[#A66AFF]">How Lernova Works</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F3EEFC]">
                Three clear steps from textbook to mastery
              </h2>
            </div>
            <div className="mt-12 grid gap-8 md:grid-cols-3">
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
                <div key={item.step} className="ln-card rounded-2xl p-6">
                  <div className="mb-4 h-1 w-14 rounded-full ln-progress-fill" />
                  <h3 className="font-display text-lg font-semibold text-[#F3EEFC]">{item.step}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#AAA0BD]">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Accessibility & Why Choose Lernova */}
        <section id="accessibility" className="mx-auto max-w-7xl px-6 py-20">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-sm font-semibold text-[#A66AFF]">Accessibility First</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F3EEFC] text-balance">
                Inclusive defaults built directly into every screen
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#AAA0BD]">
                Accessibility is not an afterthought or plugin. Every view honors keyboard navigation,
                visible focus rings, semantic landmarks, screen-reader labels, and customizable typography.
              </p>
              <button
                type="button"
                onClick={() => navigate('settings')}
                className="ln-btn-secondary mt-6 inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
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
                  text: 'Switch to Lexend or Atkinson Hyperlegible fonts, adjust font size (12px–28px), line spacing, letter spacing, and tinted reading papers.',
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
                    className="ln-card rounded-2xl p-6 transition-colors hover:border-[#A66AFF]/40"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#A66AFF]/25 bg-[#261A3D] text-[#A66AFF]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 font-display text-base font-semibold text-[#F3EEFC]">
                      {benefit.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#AAA0BD]">
                      {benefit.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Supported Languages */}
        <section id="languages" className="border-y border-[#302642]/70 bg-[#12101F]/70">
          <div className="mx-auto max-w-7xl px-6 py-20">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="text-sm font-semibold text-[#A66AFF]">Multilingual Access</p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F3EEFC]">
                  Learn in the language you think in
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('multilingual')}
                className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[#DCCBFA] transition-colors hover:text-[#F3EEFC]"
              >
                Open Multilingual Hub
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
              {LANGUAGE_OPTIONS.map((lang) => (
                <div
                  key={lang.code}
                  className="ln-card rounded-xl p-4 transition-all hover:border-[#A66AFF]/45 hover:bg-[#261A3D]/60"
                >
                  <p className="font-display text-lg font-semibold text-[#F3EEFC]">{lang.native}</p>
                  <p className="mt-1 text-xs text-[#AAA0BD]">
                    {lang.name} · {lang.region}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Sample Testimonials */}
        <section className="mx-auto max-w-7xl px-6 py-20">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#A66AFF]">Sample Learner Stories</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F3EEFC]">
              Illustrative outcomes from accessible study workflows
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {SAMPLE_TESTIMONIALS.map((item) => (
              <blockquote
                key={item.name}
                className="ln-card flex flex-col justify-between rounded-2xl p-6"
              >
                <p className="text-sm leading-relaxed text-[#F3EEFC]/90">“{item.quote}”</p>
                <footer className="mt-6 border-t border-[#302642] pt-4">
                  <p className="text-sm font-semibold text-[#F3EEFC]">{item.name}</p>
                  <p className="mt-0.5 text-xs text-[#AAA0BD]">{item.role}</p>
                  <p className="mt-2 text-xs font-medium text-[#A66AFF]">{item.outcome}</p>
                </footer>
              </blockquote>
            ))}
          </div>

          {/* Closing Conversion CTA */}
          <div className="ln-card-gradient mt-20 rounded-3xl px-8 py-14 text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#F3EEFC] sm:text-4xl text-balance">
              Start studying at your pace, in your format
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm text-[#DCCBFA] sm:text-base">
              Open the workspace immediately in guest mode or sign in with Google to save your notes,
              uploaded PDFs, quizzes, and accessibility settings across devices.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <button
                type="button"
                onClick={enterGuestMode}
                className="rounded-xl bg-[#F3EEFC] px-6 py-3 text-sm font-semibold text-[#261A3D] transition-all hover:bg-[#DCCBFA]"
              >
                Open Student Dashboard
              </button>
              <button
                type="button"
                onClick={() => navigate('auth')}
                className="ln-btn-secondary rounded-xl px-6 py-3 text-sm font-semibold"
              >
                Sign In with Google
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Dark Footer */}
      <footer className="border-t border-[#302642] bg-[#100E1C]">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#A66AFF] to-[#54227F] text-[#F3EEFC]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <p className="font-display text-base font-extrabold tracking-tight text-[#F3EEFC]">
                LERNOVA
              </p>
            </div>
            <p className="mt-3 max-w-sm text-sm text-[#AAA0BD]">
              Making quality education accessible to everyone, everywhere. Learn Without Limits.
            </p>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#DCCBFA]">Learning Tools</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#AAA0BD]">
              <li><button type="button" onClick={() => navigate('studio')} className="hover:text-[#F3EEFC]">AI Learning Studio</button></li>
              <li><button type="button" onClick={() => navigate('pdf')} className="hover:text-[#F3EEFC]">Ask Your PDF</button></li>
              <li><button type="button" onClick={() => navigate('quiz')} className="hover:text-[#F3EEFC]">Smart Quiz Center</button></li>
              <li><button type="button" onClick={() => navigate('image')} className="hover:text-[#F3EEFC]">Image-to-Explanation</button></li>
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#DCCBFA]">Connect</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#AAA0BD]">
              <li><a href="mailto:hello@lernova.edu" className="hover:text-[#F3EEFC]">hello@lernova.edu</a></li>
              <li><button type="button" onClick={() => navigate('settings')} className="hover:text-[#F3EEFC]">Accessibility Settings</button></li>
              <li><button type="button" onClick={() => navigate('dashboard')} className="hover:text-[#F3EEFC]">Student Dashboard</button></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[#302642] px-6 py-5 text-center text-xs text-[#AAA0BD]">
          © 2026 LERNOVA. Built for inclusive, accessible learning.
        </div>
      </footer>
    </div>
  );
};
