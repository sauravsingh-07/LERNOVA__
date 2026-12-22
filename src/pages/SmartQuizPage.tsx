import React, { useState } from 'react';
import { CheckCircle2, Loader2, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { aiApi } from '../lib/api';
import { BUILTIN_PRACTICE_QUIZ, LANGUAGE_OPTIONS, SAMPLE_COMPLEX_PASSAGES } from '../data/seedData';
import { scoreQuizAttempt } from '../utils/learningLogic';
import type { QuizDifficulty, QuizQuestion } from '../types';

export const SmartQuizPage: React.FC = () => {
  const { profile, quizAttempts, recordQuizAttempt, logStudySession, isOnline, notify } = useApp();
  const [material, setMaterial] = useState(SAMPLE_COMPLEX_PASSAGES[0].text);
  const [difficulty, setDifficulty] = useState<QuizDifficulty>('medium');
  const [language, setLanguage] = useState(profile.preferredLanguage || 'English');
  const [questionCount, setQuestionCount] = useState(4);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const [activeQuiz, setActiveQuiz] = useState<{
    topic: string;
    difficulty: QuizDifficulty;
    language: string;
    questions: QuizQuestion[];
  } | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof scoreQuizAttempt> | null>(null);

  const handleGenerate = async () => {
    if (material.trim().length < 20) {
      setError('Enter at least 20 characters of study material to generate a quiz.');
      return;
    }
    if (!isOnline) {
      setError('Internet connection required to generate a new AI quiz. You can launch the Offline Practice Quiz below.');
      return;
    }
    setGenerating(true);
    setError('');
    try {
      const data = await aiApi.generateQuiz({
        material: material.trim(),
        difficulty,
        language,
        questionCount,
      });
      setActiveQuiz({
        topic: data.topic,
        difficulty,
        language,
        questions: data.questions,
      });
      setAnswers({});
      setSubmitted(false);
      setResult(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Quiz generation failed.');
    } finally {
      setGenerating(false);
    }
  };

  const loadOfflineQuiz = () => {
    setActiveQuiz(BUILTIN_PRACTICE_QUIZ);
    setAnswers({});
    setSubmitted(false);
    setResult(null);
    setError('');
    notify('Loaded offline practice quiz on Climate Systems.', 'info');
  };

  const handleSubmit = async () => {
    if (!activeQuiz) return;
    const scored = scoreQuizAttempt(activeQuiz.questions, answers);
    setResult(scored);
    setSubmitted(true);
    await recordQuizAttempt({
      topic: activeQuiz.topic,
      difficulty: activeQuiz.difficulty,
      language: activeQuiz.language,
      score: scored.score,
      totalQuestions: scored.totalQuestions,
      percentage: scored.percentage,
      topicBreakdown: scored.topicBreakdown,
      questions: activeQuiz.questions,
      answers,
    });
    void logStudySession({ mode: 'quiz', topic: activeQuiz.topic, durationMinutes: Math.max(4, activeQuiz.questions.length * 2) });
    notify(`Quiz submitted! Score: ${scored.score}/${scored.totalQuestions} (${scored.percentage}%).`, 'success');
  };

  const answeredCount = activeQuiz ? Object.keys(answers).length : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Multilingual quiz generator · Instant explanations · History tracking
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-slate-950 dark:text-white">
            Smart Quiz Center
          </h2>
        </div>

        <button
          type="button"
          onClick={loadOfflineQuiz}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Load Offline Practice Quiz
        </button>
      </div>

      {/* Generator Panel */}
      {!activeQuiz ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-[#121826]">
            <div>
              <label htmlFor="quiz-material" className="block text-sm font-semibold text-slate-900 dark:text-white">
                Study notes or topic
              </label>
              <textarea
                id="quiz-material"
                rows={7}
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                placeholder="Paste chapter notes, simplified summaries, or describe a topic to quiz yourself on…"
                className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3.5 text-sm leading-relaxed dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="quiz-difficulty" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Difficulty
                </label>
                <select
                  id="quiz-difficulty"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as QuizDifficulty)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
              <div>
                <label htmlFor="quiz-lang" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Language
                </label>
                <select
                  id="quiz-lang"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  {LANGUAGE_OPTIONS.map((l) => (
                    <option key={l.code} value={l.name}>{l.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="quiz-count" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Questions
                </label>
                <select
                  id="quiz-count"
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value={3}>3 questions</option>
                  <option value={4}>4 questions</option>
                  <option value={5}>5 questions</option>
                  <option value={8}>8 questions</option>
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handleGenerate()}
              disabled={generating}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {generating ? 'Generating quiz with Gemini…' : 'Generate Smart Quiz'}
            </button>

            {error && (
              <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                {error}
              </p>
            )}
          </section>

          {/* Quiz History */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-[#121826]">
            <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
              Quiz History
            </h3>
            {quizAttempts.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                Complete your first quiz to see scores and accuracy history here.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                {quizAttempts.slice(0, 8).map((attempt) => (
                  <li key={attempt.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                        {attempt.topic}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {attempt.difficulty} · {attempt.language} · {new Date(attempt.completedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-sm font-semibold tabular-nums text-indigo-700 dark:text-indigo-400">
                      {attempt.score}/{attempt.totalQuestions} ({attempt.percentage}%)
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      ) : (
        /* Active Quiz Runner */
        <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#121826]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {activeQuiz.difficulty} · {activeQuiz.language} · {answeredCount}/{activeQuiz.questions.length} answered
              </p>
              <h3 className="mt-1 font-display text-xl font-bold text-slate-950 dark:text-white">
                {activeQuiz.topic}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveQuiz(null);
                setSubmitted(false);
                setResult(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              New Quiz
            </button>
          </div>

          {submitted && result && (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-5 dark:border-indigo-900 dark:bg-indigo-950/40">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-indigo-700 dark:text-indigo-300">Quiz Complete</p>
                  <p className="mt-1 font-display text-2xl font-bold text-slate-950 dark:text-white tabular-nums">
                    {result.score} / {result.totalQuestions} correct ({result.percentage}%)
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 text-xs">
                  {Object.entries(result.topicBreakdown).map(([topic, stats]) => (
                    <div key={topic} className="rounded-lg bg-white px-3 py-2 dark:bg-slate-900">
                      <span className="font-semibold text-slate-900 dark:text-white">{topic}</span>:{' '}
                      <span className="font-mono tabular-nums text-indigo-700 dark:text-indigo-400">
                        {stats.correct}/{stats.total}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="space-y-6">
            {activeQuiz.questions.map((q, qIdx) => {
              const selected = answers[q.id];
              const isCorrect = selected === q.correctIndex;
              return (
                <fieldset key={q.id} className="rounded-xl border border-slate-200 p-5 dark:border-slate-800">
                  <legend className="px-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                    Question {qIdx + 1} · {q.subtopic}
                  </legend>
                  <p className="mt-1 font-display text-base font-semibold text-slate-950 dark:text-white">
                    {q.question}
                  </p>

                  <div className="mt-4 space-y-2">
                    {q.options.map((opt, oIdx) => {
                      const chosen = selected === oIdx;
                      const showRight = submitted && oIdx === q.correctIndex;
                      const showWrong = submitted && chosen && !isCorrect;
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={submitted}
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                          aria-pressed={chosen}
                          className={`flex w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                            showRight
                              ? 'border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-100'
                              : showWrong
                              ? 'border-red-400 bg-red-50 text-red-950 dark:border-red-700 dark:bg-red-950/40 dark:text-red-100'
                              : chosen
                              ? 'border-indigo-600 bg-indigo-50 text-indigo-950 dark:border-indigo-500 dark:bg-indigo-950/50 dark:text-indigo-100'
                              : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                          }`}
                        >
                          <span>{opt}</span>
                          {showRight && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />}
                          {showWrong && <XCircle className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>

                  {submitted && (
                    <p className="mt-4 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                      <strong>Explanation:</strong> {q.explanation}
                    </p>
                  )}
                </fieldset>
              );
            })}
          </div>

          {!submitted && (
            <div className="flex justify-end">
              <button
                type="button"
                disabled={answeredCount < activeQuiz.questions.length}
                onClick={() => void handleSubmit()}
                className="rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                Submit Quiz ({answeredCount}/{activeQuiz.questions.length})
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
