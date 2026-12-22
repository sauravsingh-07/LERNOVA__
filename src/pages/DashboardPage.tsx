import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  FileText,
  Globe,
  Headphones,
  Image as ImageIcon,
  Layers,
  ListChecks,
  MessageSquare,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  computeAchievementBadges,
  computeAverageQuizScore,
  computeLearningStreak,
  computeStudyTotals,
} from '../utils/learningLogic';
import type { PageId } from '../types';

export const DashboardPage: React.FC = () => {
  const {
    profile,
    notes,
    removeNote,
    documents,
    quizAttempts,
    studySessions,
    navigate,
    openInTTS,
    setFocusText,
    setFocusMode,
  } = useApp();

  const streak = computeLearningStreak(studySessions);
  const { todayMinutes, totalMinutes, goalPercent } = computeStudyTotals(
    studySessions,
    profile.dailyGoalMinutes,
  );
  const avgQuiz = computeAverageQuizScore(quizAttempts);
  const badges = computeAchievementBadges({
    notesCount: notes.length,
    docsCount: documents.length,
    attempts: quizAttempts,
    streak,
    totalMinutes,
  });

  const quickTools: Array<{
    page: PageId;
    title: string;
    subtitle: string;
    icon: React.FC<{ className?: string }>;
  }> = [
    { page: 'studio', title: 'Simplify Text', subtitle: '3 comprehension levels', icon: Layers },
    { page: 'pdf', title: 'Ask Your PDF', subtitle: 'Upload & cite pages', icon: FileText },
    { page: 'tts', title: 'Audio Reader', subtitle: 'Sentence highlighting', icon: Headphones },
    { page: 'multilingual', title: 'Translate', subtitle: '10 study languages', icon: Globe },
    { page: 'tutor', title: 'AI Study Buddy', subtitle: 'Hints-first tutoring', icon: MessageSquare },
    { page: 'quiz', title: 'Smart Quiz', subtitle: 'Auto-graded MCQs', icon: ListChecks },
    { page: 'image', title: 'Explain Diagram', subtitle: 'Labels & audio script', icon: ImageIcon },
    { page: 'settings', title: 'Accessibility', subtitle: 'Fonts & high contrast', icon: BookOpen },
  ];

  return (
    <div className="space-y-8">
      {/* Greeting & Daily Goal */}
      <section className="flex flex-col justify-between gap-6 rounded-2xl border border-slate-200 bg-white p-6 md:flex-row md:items-center dark:border-slate-800 dark:bg-[#121826]">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Preferred language: {profile.preferredLanguage} · Daily goal: {profile.dailyGoalMinutes} min
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-slate-950 dark:text-white">
            Welcome back, {profile.displayName}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Pick up where you left off or launch any inclusive learning tool below.
          </p>
        </div>
        <div className="w-full max-w-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-slate-600 dark:text-slate-300">Today’s goal progress</span>
            <span className="font-mono tabular-nums text-indigo-700 dark:text-indigo-400">
              {todayMinutes} / {profile.dailyGoalMinutes} min ({goalPercent}%)
            </span>
          </div>
          <div
            className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
            role="progressbar"
            aria-valuenow={goalPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Daily learning goal progress"
          >
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-300"
              style={{ width: `${goalPercent}%` }}
            />
          </div>
        </div>
      </section>

      {/* KPI Row */}
      <section aria-label="Learning statistics" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Study Streak', value: `${streak} day${streak === 1 ? '' : 's'}`, sub: 'Consecutive active days' },
          { label: 'Total Study Time', value: `${totalMinutes} min`, sub: `${studySessions.length} logged sessions` },
          { label: 'Quiz Average', value: quizAttempts.length ? `${avgQuiz}%` : '—', sub: `${quizAttempts.length} completed` },
          { label: 'Offline Library', value: `${notes.length + documents.length}`, sub: `${notes.length} ${notes.length === 1 ? 'note' : 'notes'} · ${documents.length} ${documents.length === 1 ? 'PDF' : 'PDFs'}` },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121826]"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400">{stat.label}</p>
            <p className="mt-2 font-display text-2xl font-bold text-slate-950 dark:text-white tabular-nums">
              {stat.value}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{stat.sub}</p>
          </div>
        ))}
      </section>

      {/* Quick Tool Grid */}
      <section aria-label="Quick launch tools">
        <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
          Learning Tools
        </h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {quickTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.page}
                type="button"
                onClick={() => navigate(tool.page)}
                className="flex items-center gap-3.5 rounded-xl border border-slate-200 bg-white p-4 text-left hover:border-indigo-300 hover:bg-indigo-50/40 dark:border-slate-800 dark:bg-[#121826] dark:hover:border-indigo-700 dark:hover:bg-indigo-950/30 transition-colors"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {tool.title}
                  </span>
                  <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                    {tool.subtitle}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Saved Offline Notes + Achievement Badges */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-[#121826]">
          <div className="flex items-center justify-between gap-4">
            <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
              Saved Offline Notes
            </h3>
            <button
              type="button"
              onClick={() => navigate('studio')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-800 dark:text-indigo-400"
            >
              Create new
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {notes.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
              <BookOpen className="mx-auto h-6 w-6 text-slate-400" aria-hidden="true" />
              <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-300">
                No saved notes yet
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Simplify any textbook paragraph in the AI Learning Studio and save it for offline reading.
              </p>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {notes.slice(0, 6).map((note) => (
                <li key={note.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {note.title}
                    </h4>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {note.category} · {note.level} · {note.language} · Available offline
                    </p>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {note.content}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openInTTS(note.title, note.content)}
                      className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      Listen
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFocusText(note.content);
                        setFocusMode(true);
                      }}
                      className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      Focus
                    </button>
                    <button
                      type="button"
                      onClick={() => void removeNote(note.id)}
                      aria-label={`Delete note ${note.title}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-[#121826]">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
              Achievement Badges
            </h3>
            <button
              type="button"
              onClick={() => navigate('progress')}
              className="text-xs font-semibold text-indigo-700 hover:text-indigo-800 dark:text-indigo-400"
            >
              View progress
            </button>
          </div>
          <ul className="mt-4 space-y-3">
            {badges.map((badge) => (
              <li
                key={badge.id}
                className={`flex items-start gap-3 rounded-xl border p-3.5 ${
                  badge.earned
                    ? 'border-indigo-200 bg-indigo-50/50 dark:border-indigo-900 dark:bg-indigo-950/30'
                    : 'border-slate-200 bg-slate-50/50 opacity-75 dark:border-slate-800 dark:bg-slate-900/40'
                }`}
              >
                <Award
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    badge.earned ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{badge.title}</p>
                    <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {badge.earned ? 'Earned' : badge.progress}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">{badge.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};
