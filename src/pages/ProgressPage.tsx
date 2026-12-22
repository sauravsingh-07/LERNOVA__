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
        <p className="text-xs font-semibold uppercase tracking-wider text-[#A66AFF]">
          Personal learning analytics · Updated automatically from every session
        </p>
        <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#F3EEFC]">
          Learning Progress Dashboard
        </h2>
      </div>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Active Streak', value: `${streak}d`, sub: 'Consecutive study days', featured: true },
          { label: 'Today', value: `${todayMinutes}m`, sub: `${goalPercent}% of ${profile.dailyGoalMinutes}m goal` },
          { label: 'Total Time', value: `${totalMinutes}m`, sub: `${studySessions.length} sessions` },
          { label: 'Avg Quiz Score', value: quizAttempts.length ? `${avgQuiz}%` : '—', sub: `${quizAttempts.length} attempts` },
        ].map((kpi) => (
          <div key={kpi.label} className={`${kpi.featured ? 'ln-card-gradient' : 'ln-card'} rounded-2xl p-5`}>
            <p className={`text-xs ${kpi.featured ? 'text-[#DCCBFA]' : 'text-[#AAA0BD]'}`}>{kpi.label}</p>
            <p className="mt-2 font-display text-3xl font-bold text-[#F3EEFC] tabular-nums">{kpi.value}</p>
            <p className={`mt-1 text-xs ${kpi.featured ? 'text-[#DCCBFA]/85' : 'text-[#AAA0BD]'}`}>{kpi.sub}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="ln-card rounded-2xl p-6 lg:col-span-6">
          <h3 className="font-display text-base font-semibold text-[#F3EEFC]">
            Study Time by Mode
          </h3>
          {modeEntries.length === 0 ? (
            <p className="mt-4 text-sm text-[#AAA0BD]">No study sessions logged yet.</p>
          ) : (
            <div className="mt-5 space-y-4">
              {modeEntries.map(([mode, mins]) => {
                const width = Math.round((mins / maxModeMins) * 100);
                return (
                  <div key={mode}>
                    <div className="flex justify-between text-xs">
                      <span className="font-medium capitalize text-[#F3EEFC]">{mode}</span>
                      <span className="font-mono text-[#DCCBFA] tabular-nums">{mins} min</span>
                    </div>
                    <div className="ln-progress-track mt-1.5 h-2.5 w-full overflow-hidden rounded-full">
                      <div className="ln-progress-fill h-full rounded-full" style={{ width: `${width}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="ln-card rounded-2xl p-6 lg:col-span-6">
          <h3 className="font-display text-base font-semibold text-[#F3EEFC]">
            Quiz Score Trend
          </h3>
          {quizAttempts.length === 0 ? (
            <p className="mt-4 text-sm text-[#AAA0BD]">Complete a quiz to track accuracy over time.</p>
          ) : (
            <div className="mt-5 space-y-4">
              {quizAttempts.slice(0, 6).map((q) => (
                <div key={q.id}>
                  <div className="flex justify-between text-xs">
                    <span className="truncate pr-3 font-medium text-[#F3EEFC]">{q.topic}</span>
                    <span className="shrink-0 font-mono text-[#DCCBFA] tabular-nums">
                      {q.percentage}% ({q.score}/{q.totalQuestions})
                    </span>
                  </div>
                  <div className="ln-progress-track mt-1.5 h-2.5 w-full overflow-hidden rounded-full">
                    <div
                      className="ln-progress-fill h-full rounded-full"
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
        <section className="ln-card rounded-2xl p-6 lg:col-span-7">
          <h3 className="font-display text-base font-semibold text-[#F3EEFC]">
            Recent Activity Log
          </h3>
          <ul className="mt-4 divide-y divide-[#302642]">
            {studySessions.slice(0, 10).map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#261A3D] text-[#A66AFF]">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#F3EEFC]">{s.topic}</p>
                    <p className="text-xs capitalize text-[#AAA0BD]">
                      {s.mode} · {new Date(s.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-xs text-[#DCCBFA] tabular-nums">
                  {s.durationMinutes} min
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="ln-card-elevated rounded-2xl p-6 lg:col-span-5">
          <h3 className="font-display text-base font-semibold text-[#F3EEFC]">
            Milestones
          </h3>
          <ul className="mt-4 space-y-3">
            {badges.map((b) => (
              <li
                key={b.id}
                className={`flex items-center justify-between gap-3 rounded-xl border p-3 ${
                  b.earned ? 'border-[#A66AFF]/35 bg-[#261A3D]/80' : 'border-[#302642] bg-[#12101F]/70'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Award className={`h-4 w-4 shrink-0 ${b.earned ? 'text-[#DCCBFA]' : 'text-[#AAA0BD]'}`} />
                  <div>
                    <p className="text-sm font-medium text-[#F3EEFC]">{b.title}</p>
                    <p className="text-xs text-[#AAA0BD]">{b.description}</p>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-xs text-[#A66AFF] tabular-nums">
                  {b.earned ? 'Earned' : b.progress}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};
