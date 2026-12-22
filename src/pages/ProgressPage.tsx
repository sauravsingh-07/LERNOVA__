import React from 'react';
import { Award, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  computeAchievementBadges,
  computeAverageQuizScore,
  computeLearningStreak,
  computeStudyTotals,
} from '../utils/learningLogic';

export const ProgressPage: React.FC = () => {
  const { profile, notes, documents, quizAttempts, studySessions } = useApp();
  const streak = computeLearningStreak(studySessions);
  const { todayMinutes, totalMinutes, goalPercent, byMode } = computeStudyTotals(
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

  const maxModeMins = Math.max(10, ...Object.values(byMode));
  const modeEntries = Object.entries(byMode).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Personal learning analytics · Updated automatically from every session
        </p>
        <h2 className="mt-1 font-display text-2xl font-bold text-slate-950 dark:text-white">
          Learning Progress Dashboard
        </h2>
      </div>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Active Streak', value: `${streak}d`, sub: 'Consecutive study days' },
          { label: 'Today', value: `${todayMinutes}m`, sub: `${goalPercent}% of ${profile.dailyGoalMinutes}m goal` },
          { label: 'Total Time', value: `${totalMinutes}m`, sub: `${studySessions.length} sessions` },
          { label: 'Avg Quiz Score', value: quizAttempts.length ? `${avgQuiz}%` : '—', sub: `${quizAttempts.length} attempts` },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#121826]">
            <p className="text-xs text-slate-500 dark:text-slate-400">{kpi.label}</p>
            <p className="mt-2 font-display text-2xl font-bold text-slate-950 dark:text-white tabular-nums">{kpi.value}</p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{kpi.sub}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-[#121826]">
          <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
            Study Time by Mode
          </h3>
          {modeEntries.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No study sessions logged yet.</p>
          ) : (
            <div className="mt-5 space-y-4">
              {modeEntries.map(([mode, mins]) => {
                const width = Math.round((mins / maxModeMins) * 100);
                return (
                  <div key={mode}>
                    <div className="flex justify-between text-xs">
                      <span className="capitalize font-medium text-slate-800 dark:text-slate-200">{mode}</span>
                      <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">{mins} min</span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div className="h-full rounded-full bg-indigo-600" style={{ width: `${width}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-[#121826]">
          <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
            Quiz Score Trend
          </h3>
          {quizAttempts.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">Complete a quiz to track accuracy over time.</p>
          ) : (
            <div className="mt-5 space-y-3">
              {quizAttempts.slice(0, 6).map((q) => (
                <div key={q.id}>
                  <div className="flex justify-between text-xs">
                    <span className="truncate pr-3 font-medium text-slate-800 dark:text-slate-200">{q.topic}</span>
                    <span className="shrink-0 font-mono tabular-nums text-blue-700 dark:text-blue-400">
                      {q.percentage}% ({q.score}/{q.totalQuestions})
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full ${q.percentage >= 80 ? 'bg-indigo-600' : 'bg-blue-500'}`}
                      style={{ width: `${q.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-[#121826]">
          <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
            Recent Activity Log
          </h3>
          <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {studySessions.slice(0, 10).map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                <div className="flex min-w-0 items-center gap-3">
                  <Clock className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-900 dark:text-white">{s.topic}</p>
                    <p className="text-xs capitalize text-slate-500 dark:text-slate-400">
                      {s.mode} · {new Date(s.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                  {s.durationMinutes} min
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-[#121826]">
          <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
            Milestones
          </h3>
          <ul className="mt-4 space-y-3">
            {badges.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <Award className={`h-4 w-4 ${b.earned ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`} />
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">{b.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{b.description}</p>
                  </div>
                </div>
                <span className="font-mono text-xs tabular-nums text-slate-500">
                  {b.earned ? 'Done' : b.progress}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};
