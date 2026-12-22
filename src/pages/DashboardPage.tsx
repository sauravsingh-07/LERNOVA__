import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Flame,
  Globe,
  Headphones,
  Image as ImageIcon,
  Layers,
  ListChecks,
  Loader2,
  MessageSquare,
  Search,
  Send,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { aiApi } from '../lib/api';
import {
  computeAchievementBadges,
  computeAverageQuizScore,
  computeLearningStreak,
  computeStudyTotals,
} from '../utils/learningLogic';
import type { PageId } from '../types';

const DAY_HEADERS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const STARTER_PROMPTS = [
  'Summarize my study focus in 3 points',
  'Give me a memory trick for photosynthesis',
  'Quiz me on key science terms',
];

function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const DashboardPage: React.FC = () => {
  const {
    profile,
    notes,
    removeNote,
    documents,
    removeDocument,
    quizAttempts,
    studySessions,
    navigate,
    openInTTS,
    setFocusText,
    setFocusMode,
    isOnline,
    notify,
  } = useApp();

  const [lessonSearch, setLessonSearch] = useState('');
  const [calendarCursor, setCalendarCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDateKey, setSelectedDateKey] = useState(() => toDateKey(new Date()));

  // Embedded functional AI Assistant state
  const [assistantInput, setAssistantInput] = useState('');
  const [assistantBusy, setAssistantBusy] = useState(false);
  const [assistantError, setAssistantError] = useState('');
  const [assistantMessages, setAssistantMessages] = useState<
    Array<{ role: 'user' | 'assistant'; content: string }>
  >([
    {
      role: 'assistant',
      content: `Hi ${profile.displayName}. Ask me to break down a tough concept, translate a definition, or suggest your next study step in ${profile.preferredLanguage}.`,
    },
  ]);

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

  const earnedBadgesCount = badges.filter((b) => b.earned).length;
  const quizGoalPercent = Math.min(100, quizAttempts.length > 0 ? avgQuiz : 0);
  const libraryTarget = 10;
  const libraryPercent = Math.min(100, Math.round(((notes.length + documents.length) / libraryTarget) * 100));

  // Combine notes & documents into Recent Lessons filtered by search
  const recentLessons = useMemo(() => {
    const query = lessonSearch.trim().toLowerCase();
    const noteItems = notes.map((n) => ({
      kind: 'note' as const,
      id: n.id,
      title: n.title,
      meta: `${n.category} · ${n.level} · ${n.language}`,
      preview: n.content,
      createdAt: n.createdAt,
      fullText: n.content,
    }));
    const docItems = documents.map((d) => ({
      kind: 'pdf' as const,
      id: d.id,
      title: d.title,
      meta: `PDF · ${d.pageCount} ${d.pageCount === 1 ? 'page' : 'pages'} · ${d.fileName}`,
      preview: d.summary || d.extractedText,
      createdAt: d.createdAt,
      fullText: d.extractedText,
    }));

    return [...noteItems, ...docItems]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .filter((item) => {
        if (!query) return true;
        return (
          item.title.toLowerCase().includes(query) ||
          item.meta.toLowerCase().includes(query) ||
          item.preview.toLowerCase().includes(query)
        );
      });
  }, [notes, documents, lessonSearch]);

  // Calendar calculation mapped to real logged studySessions
  const sessionsByDate = useMemo(() => {
    const map = new Map<string, typeof studySessions>();
    studySessions.forEach((sess) => {
      const key = toDateKey(new Date(sess.createdAt));
      const existing = map.get(key) ?? [];
      existing.push(sess);
      map.set(key, existing);
    });
    return map;
  }, [studySessions]);

  const calendarDays = useMemo(() => {
    const year = calendarCursor.getFullYear();
    const month = calendarCursor.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ key: string; day: number | null; minutes: number }> = [];

    for (let i = 0; i < firstWeekday; i += 1) {
      cells.push({ key: `pad-${i}`, day: null, minutes: 0 });
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      const key = toDateKey(new Date(year, month, d));
      const items = sessionsByDate.get(key) ?? [];
      const mins = items.reduce((acc, s) => acc + s.durationMinutes, 0);
      cells.push({ key, day: d, minutes: mins });
    }
    return cells;
  }, [calendarCursor, sessionsByDate]);

  const todayKey = toDateKey(new Date());
  const selectedSessions = sessionsByDate.get(selectedDateKey) ?? [];
  const monthLabel = calendarCursor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  const askAssistant = async (promptText?: string) => {
    const message = (promptText ?? assistantInput).trim();
    if (!message || assistantBusy) return;
    if (!isOnline) {
      setAssistantError('You are offline. Reconnect to ask the AI Assistant.');
      return;
    }

    const nextHistory = [...assistantMessages, { role: 'user' as const, content: message }];
    setAssistantMessages(nextHistory);
    setAssistantInput('');
    setAssistantError('');
    setAssistantBusy(true);

    try {
      const res = await aiApi.tutorChat({
        message,
        language: profile.preferredLanguage,
        level: 'Beginner',
        hintsFirst: true,
        subject: 'General Studies',
        history: nextHistory.slice(-6),
      });
      setAssistantMessages((prev) => [...prev, { role: 'assistant', content: res.reply }]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach AI Assistant right now.';
      setAssistantError(msg);
      notify(msg, 'error');
    } finally {
      setAssistantBusy(false);
    }
  };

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
    { page: 'settings', title: 'Accessibility', subtitle: 'Fonts & spacing', icon: BookOpen },
  ];

  const notesWord = notes.length === 1 ? 'note' : 'notes';
  const pdfWord = documents.length === 1 ? 'PDF' : 'PDFs';

  return (
    <div className="space-y-6">
      {/* Top Overview Heading + Search Bar + Profile Summary */}
      <section className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#A66AFF]">
            {profile.preferredLanguage} · Daily goal {profile.dailyGoalMinutes} min
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#F3EEFC] sm:text-4xl">
            Overview
          </h2>
          <p className="mt-1 text-sm text-[#AAA0BD]">
            Welcome back, {profile.displayName}. Track progress, revisit lessons, and study with AI.
          </p>
        </div>

        <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center lg:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#AAA0BD]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={lessonSearch}
              onChange={(e) => setLessonSearch(e.target.value)}
              placeholder="Filter lessons…"
              aria-label="Filter recent lessons"
              className="ln-input w-full rounded-xl py-2.5 pr-4 pl-10 text-sm"
            />
          </div>

          <button
            type="button"
            onClick={() => navigate('studio')}
            className="ln-btn-primary inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            New Study Note
          </button>
        </div>
      </section>

      {/* Personalized Learning Statistics Row */}
      <section aria-label="Learning statistics" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="ln-card-gradient rounded-2xl p-5">
          <div className="flex items-center justify-between text-[#DCCBFA]">
            <span className="text-xs font-medium">Study Streak</span>
            <Flame className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-[#F3EEFC] tabular-nums">
            {streak} <span className="text-base font-medium text-[#DCCBFA]">day{streak === 1 ? '' : 's'}</span>
          </p>
          <p className="mt-1 text-xs text-[#DCCBFA]/85">Consecutive active days</p>
        </div>

        <div className="ln-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-[#AAA0BD]">
            <span className="text-xs font-medium">Total Study Time</span>
            <Clock className="h-4 w-4 text-[#A66AFF]" aria-hidden="true" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-[#F3EEFC] tabular-nums">
            {totalMinutes} <span className="text-base font-medium text-[#AAA0BD]">min</span>
          </p>
          <p className="mt-1 text-xs text-[#AAA0BD]">
            {studySessions.length} logged {studySessions.length === 1 ? 'session' : 'sessions'}
          </p>
        </div>

        <div className="ln-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-[#AAA0BD]">
            <span className="text-xs font-medium">Quiz Average</span>
            <ListChecks className="h-4 w-4 text-[#A66AFF]" aria-hidden="true" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-[#F3EEFC] tabular-nums">
            {quizAttempts.length ? `${avgQuiz}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-[#AAA0BD]">
            {quizAttempts.length} {quizAttempts.length === 1 ? 'attempt' : 'attempts'} completed
          </p>
        </div>

        <div className="ln-card rounded-2xl p-5">
          <div className="flex items-center justify-between text-[#AAA0BD]">
            <span className="text-xs font-medium">Offline Library</span>
            <BookOpen className="h-4 w-4 text-[#A66AFF]" aria-hidden="true" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-[#F3EEFC] tabular-nums">
            {notes.length + documents.length}
          </p>
          <p className="mt-1 text-xs text-[#AAA0BD]">
            {notes.length} {notesWord} · {documents.length} {pdfWord}
          </p>
        </div>
      </section>

      {/* Main Bento Grid: Learning Progress + Recent Lessons (left 8) | AI Assistant + Study Calendar (right 4) */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="min-w-0 space-y-6 xl:col-span-8">
          {/* Learning Progress Card */}
          <section className="ln-card rounded-2xl p-6" aria-label="Learning progress">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#F3EEFC]">
                  Learning Progress
                </h3>
                <p className="text-xs text-[#AAA0BD]">Daily pacing and mastery milestones</p>
              </div>
              <button
                type="button"
                onClick={() => navigate('progress')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#DCCBFA] transition-colors hover:text-[#F3EEFC]"
              >
                Full analytics
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-[#302642] bg-[#12101F] p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#AAA0BD]">Daily Goal</span>
                  <span className="font-mono text-[#DCCBFA] tabular-nums">{goalPercent}%</span>
                </div>
                <p className="mt-2 font-display text-lg font-bold text-[#F3EEFC] tabular-nums">
                  {todayMinutes} / {profile.dailyGoalMinutes} min
                </p>
                <div
                  className="ln-progress-track mt-3 h-2 w-full overflow-hidden rounded-full"
                  role="progressbar"
                  aria-valuenow={goalPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Daily learning goal progress"
                >
                  <div className="ln-progress-fill h-full rounded-full transition-all duration-300" style={{ width: `${goalPercent}%` }} />
                </div>
              </div>

              <div className="rounded-xl border border-[#302642] bg-[#12101F] p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#AAA0BD]">Quiz Mastery</span>
                  <span className="font-mono text-[#DCCBFA] tabular-nums">{quizGoalPercent}%</span>
                </div>
                <p className="mt-2 font-display text-lg font-bold text-[#F3EEFC] tabular-nums">
                  {quizAttempts.length > 0 ? `${avgQuiz}% avg` : 'Start first quiz'}
                </p>
                <div
                  className="ln-progress-track mt-3 h-2 w-full overflow-hidden rounded-full"
                  role="progressbar"
                  aria-valuenow={quizGoalPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Quiz mastery progress"
                >
                  <div className="ln-progress-fill h-full rounded-full transition-all duration-300" style={{ width: `${quizGoalPercent}%` }} />
                </div>
              </div>

              <div className="rounded-xl border border-[#302642] bg-[#12101F] p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#AAA0BD]">Library Growth</span>
                  <span className="font-mono text-[#DCCBFA] tabular-nums">{libraryPercent}%</span>
                </div>
                <p className="mt-2 font-display text-lg font-bold text-[#F3EEFC] tabular-nums">
                  {notes.length + documents.length} / {libraryTarget} items
                </p>
                <div
                  className="ln-progress-track mt-3 h-2 w-full overflow-hidden rounded-full"
                  role="progressbar"
                  aria-valuenow={libraryPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Library growth progress"
                >
                  <div className="ln-progress-fill h-full rounded-full transition-all duration-300" style={{ width: `${libraryPercent}%` }} />
                </div>
              </div>
            </div>
          </section>

          {/* Recent Lessons (Notes + PDFs) */}
          <section className="ln-card rounded-2xl p-6" aria-label="Recent lessons">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#F3EEFC]">
                  Recent Lessons
                </h3>
                <p className="text-xs text-[#AAA0BD]">
                  {lessonSearch.trim()
                    ? `Showing ${recentLessons.length} matching item${recentLessons.length === 1 ? '' : 's'}`
                    : 'Your latest simplified notes and uploaded PDFs'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('pdf')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#DCCBFA] transition-colors hover:text-[#F3EEFC]"
              >
                Upload PDF
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {recentLessons.length === 0 ? (
              <div className="mt-5 rounded-2xl border border-dashed border-[#302642] bg-[#12101F]/60 p-8 text-center">
                <BookOpen className="mx-auto h-6 w-6 text-[#A66AFF]" aria-hidden="true" />
                <p className="mt-2 text-sm font-medium text-[#F3EEFC]">
                  {lessonSearch.trim() ? 'No lessons match your search' : 'No saved lessons yet'}
                </p>
                <p className="mt-1 text-xs text-[#AAA0BD]">
                  {lessonSearch.trim()
                    ? 'Try a different keyword or clear the search filter.'
                    : 'Simplify any textbook paragraph in AI Learning Studio or upload a PDF to begin.'}
                </p>
              </div>
            ) : (
              <ul className="mt-4 space-y-3">
                {recentLessons.slice(0, 6).map((item) => (
                  <li
                    key={`${item.kind}-${item.id}`}
                    className="flex flex-col gap-3 rounded-xl border border-[#302642] bg-[#12101F]/80 p-4 transition-colors hover:border-[#A66AFF]/40 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#A66AFF]/25 bg-[#261A3D] text-[#DCCBFA]">
                        {item.kind === 'pdf' ? (
                          <FileText className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Layers className="h-4 w-4" aria-hidden="true" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <h4 className="truncate text-sm font-semibold text-[#F3EEFC]">{item.title}</h4>
                        <p className="mt-0.5 text-xs text-[#A66AFF]">{item.meta}</p>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#AAA0BD]">
                          {item.preview}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openInTTS(item.title, item.fullText)}
                        className="ln-btn-secondary rounded-lg px-2.5 py-1.5 text-xs font-medium"
                      >
                        Listen
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setFocusText(item.fullText);
                          setFocusMode(true);
                        }}
                        className="ln-btn-secondary rounded-lg px-2.5 py-1.5 text-xs font-medium"
                      >
                        Focus
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          item.kind === 'pdf'
                            ? void removeDocument(item.id)
                            : void removeNote(item.id)
                        }
                        aria-label={`Delete ${item.title}`}
                        className="rounded-lg border border-transparent p-1.5 text-[#AAA0BD] transition-colors hover:border-[#A66AFF]/30 hover:bg-[#2E1436] hover:text-[#DCCBFA]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Balanced 4x2 Quick Launch Grid */}
          <section aria-label="Quick launch tools">
            <h3 className="font-display text-lg font-semibold text-[#F3EEFC]">
              AI Learning Tools
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {quickTools.map((tool) => {
                const Icon = tool.icon;
                return (
                  <button
                    key={tool.page}
                    type="button"
                    onClick={() => navigate(tool.page)}
                    className="ln-card group flex items-center gap-3 rounded-xl p-3.5 text-left transition-all hover:border-[#A66AFF]/50 hover:bg-[#261A3D]/60 hover:shadow-[0_12px_28px_-14px_rgba(166,106,255,0.45)]"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#A66AFF]/25 bg-[#261A3D] text-[#DCCBFA] transition-colors group-hover:bg-[#54227F]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-[#F3EEFC]">
                        {tool.title}
                      </span>
                      <span className="block truncate text-xs text-[#AAA0BD]">
                        {tool.subtitle}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Rail: Study Calendar + AI Assistant Panel + Achievement Badges */}
        <div className="min-w-0 space-y-6 xl:col-span-4">
          {/* Interactive Study Calendar */}
          <section className="ln-card rounded-2xl p-5" aria-label="Study calendar">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-[#A66AFF]" aria-hidden="true" />
                <h3 className="font-display text-base font-semibold text-[#F3EEFC]">
                  Study Calendar
                </h3>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setCalendarCursor(
                      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1),
                    )
                  }
                  aria-label="Previous month"
                  className="rounded-lg border border-[#302642] bg-[#12101F] p-1 text-[#AAA0BD] transition-colors hover:border-[#A66AFF]/45 hover:text-[#F3EEFC]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="min-w-[104px] text-center text-xs font-semibold text-[#DCCBFA]">
                  {monthLabel}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setCalendarCursor(
                      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1),
                    )
                  }
                  aria-label="Next month"
                  className="rounded-lg border border-[#302642] bg-[#12101F] p-1 text-[#AAA0BD] transition-colors hover:border-[#A66AFF]/45 hover:text-[#F3EEFC]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-[#AAA0BD]">
              {DAY_HEADERS.map((d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((cell) => {
                if (cell.day === null) {
                  return <div key={cell.key} className="h-9" aria-hidden="true" />;
                }
                const isToday = cell.key === todayKey;
                const isSelected = cell.key === selectedDateKey;
                const hasActivity = cell.minutes > 0;

                return (
                  <button
                    key={cell.key}
                    type="button"
                    onClick={() => setSelectedDateKey(cell.key)}
                    aria-label={`${cell.key}${hasActivity ? `, ${cell.minutes} minutes studied` : ''}`}
                    className={`relative flex h-9 flex-col items-center justify-center rounded-lg text-xs font-medium tabular-nums transition-all ${
                      isSelected
                        ? 'bg-gradient-to-br from-[#6935A5] to-[#54227F] text-[#F3EEFC] ring-1 ring-[#DCCBFA]/60'
                        : hasActivity
                        ? 'bg-[#261A3D] text-[#DCCBFA] hover:bg-[#54227F]/70'
                        : isToday
                        ? 'border border-[#A66AFF]/60 bg-[#12101F] text-[#F3EEFC]'
                        : 'text-[#AAA0BD] hover:bg-[#12101F] hover:text-[#F3EEFC]'
                    }`}
                  >
                    <span>{cell.day}</span>
                    {hasActivity && (
                      <span
                        className={`mt-0.5 h-1 w-1 rounded-full ${
                          isSelected ? 'bg-[#F3EEFC]' : 'bg-[#A66AFF]'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 rounded-xl border border-[#302642] bg-[#12101F] p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A66AFF]">
                {selectedDateKey === todayKey ? 'Today’s Sessions' : `Sessions on ${selectedDateKey}`}
              </p>
              {selectedSessions.length === 0 ? (
                <p className="mt-1.5 text-xs text-[#AAA0BD]">
                  No sessions logged on this day. Start a lesson or quiz to build your streak.
                </p>
              ) : (
                <ul className="mt-2 space-y-1.5">
                  {selectedSessions.slice(0, 3).map((s) => (
                    <li key={s.id} className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate text-[#F3EEFC]">{s.topic}</span>
                      <span className="shrink-0 font-mono text-[#DCCBFA] tabular-nums">
                        {s.durationMinutes}m
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {/* Embedded AI Assistant Panel */}
          <section className="ln-card-elevated flex flex-col rounded-2xl p-5" aria-label="AI Assistant">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#A66AFF] to-[#54227F] text-[#F3EEFC]">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-base font-semibold text-[#F3EEFC]">
                    AI Assistant
                  </h3>
                  <p className="text-[11px] text-[#AAA0BD]">Hints-first tutor · {profile.preferredLanguage}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('tutor')}
                className="text-xs font-semibold text-[#DCCBFA] transition-colors hover:text-[#F3EEFC]"
              >
                Expand
              </button>
            </div>

            <div className="mt-4 max-h-60 space-y-2.5 overflow-y-auto pr-1">
              {assistantMessages.map((msg, idx) => (
                <div
                  key={`${msg.role}-${idx}`}
                  className={`rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'ml-6 bg-gradient-to-r from-[#54227F] to-[#6935A5] text-[#F3EEFC]'
                      : 'mr-4 border border-[#302642] bg-[#12101F] text-[#F3EEFC]/90'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                  {msg.role === 'assistant' && idx > 0 && (
                    <button
                      type="button"
                      onClick={() => openInTTS('AI Assistant Reply', msg.content)}
                      className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-[#A66AFF] hover:text-[#DCCBFA]"
                    >
                      <Volume2 className="h-3 w-3" aria-hidden="true" />
                      Read aloud
                    </button>
                  )}
                </div>
              ))}
              {assistantBusy && (
                <div className="mr-4 flex items-center gap-2 rounded-xl border border-[#302642] bg-[#12101F] px-3.5 py-2.5 text-xs text-[#DCCBFA]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#A66AFF]" aria-hidden="true" />
                  Thinking through a helpful hint…
                </div>
              )}
            </div>

            {assistantError && (
              <p role="alert" className="mt-2 rounded-lg border border-[#E2A8F0]/30 bg-[#2E1436] px-3 py-2 text-xs text-[#DCCBFA]">
                {assistantError}
              </p>
            )}

            <div className="mt-3 flex flex-wrap gap-1.5">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void askAssistant(prompt)}
                  disabled={assistantBusy}
                  className="rounded-lg border border-[#302642] bg-[#12101F] px-2.5 py-1 text-[11px] text-[#AAA0BD] transition-colors hover:border-[#A66AFF]/45 hover:bg-[#261A3D] hover:text-[#DCCBFA] disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <form
              className="mt-3 flex items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                void askAssistant();
              }}
            >
              <input
                type="text"
                value={assistantInput}
                onChange={(e) => setAssistantInput(e.target.value)}
                placeholder="Ask a quick question…"
                aria-label="Ask the AI Assistant"
                className="ln-input flex-1 rounded-xl px-3 py-2 text-xs"
              />
              <button
                type="submit"
                disabled={assistantBusy || !assistantInput.trim()}
                aria-label="Send message to AI Assistant"
                className="ln-btn-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-xl disabled:opacity-50"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </section>

          {/* Compact Achievement Badges */}
          <section className="ln-card rounded-2xl p-5" aria-label="Achievement badges">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-[#A66AFF]" aria-hidden="true" />
                <h3 className="font-display text-base font-semibold text-[#F3EEFC]">
                  Milestones
                </h3>
              </div>
              <span className="font-mono text-xs text-[#DCCBFA] tabular-nums">
                {earnedBadgesCount} / {badges.length}
              </span>
            </div>
            <ul className="mt-3 space-y-2.5">
              {badges.map((badge) => (
                <li
                  key={badge.id}
                  className={`flex items-start gap-3 rounded-xl border p-3 ${
                    badge.earned
                      ? 'border-[#A66AFF]/35 bg-[#261A3D]/80'
                      : 'border-[#302642] bg-[#12101F]/70 opacity-75'
                  }`}
                >
                  <Award
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      badge.earned ? 'text-[#DCCBFA]' : 'text-[#AAA0BD]'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-semibold text-[#F3EEFC]">{badge.title}</p>
                      <span className="shrink-0 font-mono text-[11px] text-[#A66AFF] tabular-nums">
                        {badge.earned ? 'Earned' : badge.progress}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#AAA0BD]">{badge.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};
