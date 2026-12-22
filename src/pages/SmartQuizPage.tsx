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
          <p className="text-xs font-semibold uppercase tracking-wider text-[#A66AFF]">
            Multilingual quiz generator · Instant explanations · History tracking
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#F3EEFC]">
            Smart Quiz Center
          </h2>
        </div>

        <button
          type="button"
          onClick={loadOfflineQuiz}
          className="ln-btn-secondary rounded-xl px-4 py-2 text-xs font-semibold"
        >
          Load Offline Practice Quiz
        </button>
      </div>

      {/* Generator Panel */}
      {!activeQuiz ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="ln-card space-y-4 rounded-2xl p-6 lg:col-span-7">
            <div>
              <label htmlFor="quiz-material" className="block text-sm font-semibold text-[#F3EEFC]">
                Study notes or topic
              </label>
              <textarea
                id="quiz-material"
                rows={7}
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                placeholder="Paste chapter notes, simplified summaries, or describe a topic to quiz yourself on…"
                className="ln-input mt-2 w-full rounded-xl p-3.5 text-sm leading-relaxed"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="quiz-difficulty" className="block text-xs font-semibold text-[#DCCBFA]">
                  Difficulty
                </label>
                <select
                  id="quiz-difficulty"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as QuizDifficulty)}
                  className="ln-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                >
                  <option value="easy" className="bg-[#12101F] text-[#F3EEFC]">Easy</option>
                  <option value="medium" className="bg-[#12101F] text-[#F3EEFC]">Medium</option>
                  <option value="hard" className="bg-[#12101F] text-[#F3EEFC]">Hard</option>
                </select>
              </div>
              <div>
                <label htmlFor="quiz-lang" className="block text-xs font-semibold text-[#DCCBFA]">
                  Language
                </label>
                <select
                  id="quiz-lang"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="ln-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                >
                  {LANGUAGE_OPTIONS.map((l) => (
                    <option key={l.code} value={l.name} className="bg-[#12101F] text-[#F3EEFC]">
                      {l.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="quiz-count" className="block text-xs font-semibold text-[#DCCBFA]">
                  Questions
                </label>
                <select
                  id="quiz-count"
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="ln-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                >
                  <option value={3} className="bg-[#12101F] text-[#F3EEFC]">3 questions</option>
                  <option value={4} className="bg-[#12101F] text-[#F3EEFC]">4 questions</option>
                  <option value={5} className="bg-[#12101F] text-[#F3EEFC]">5 questions</option>
                  <option value={8} className="bg-[#12101F] text-[#F3EEFC]">8 questions</option>
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handleGenerate()}
              disabled={generating}
              className="ln-btn-primary flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold disabled:opacity-60"
            >
              {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {generating ? 'Generating quiz…' : 'Generate Smart Quiz'}
            </button>

            {error && (
              <p role="alert" className="rounded-xl border border-[#E2A8F0]/35 bg-[#2E1436] p-3 text-xs text-[#DCCBFA]">
                {error}
              </p>
            )}
          </section>

          {/* Quiz History */}
          <section className="ln-card-elevated rounded-2xl p-6 lg:col-span-5">
            <h3 className="font-display text-base font-semibold text-[#F3EEFC]">
              Quiz History
            </h3>
            {quizAttempts.length === 0 ? (
              <p className="mt-4 text-sm text-[#AAA0BD]">
                Complete your first quiz to see scores and accuracy history here.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[#302642]">
                {quizAttempts.slice(0, 8).map((attempt) => (
                  <li key={attempt.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#F3EEFC]">
                        {attempt.topic}
                      </p>
                      <p className="text-xs text-[#AAA0BD]">
                        {attempt.difficulty} · {attempt.language} · {new Date(attempt.completedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-sm font-semibold text-[#DCCBFA] tabular-nums">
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
        <section className="ln-card space-y-6 rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#302642] pb-4">
            <div>
              <p className="text-xs font-medium text-[#A66AFF]">
                {activeQuiz.difficulty} · {activeQuiz.language} · {answeredCount}/{activeQuiz.questions.length} answered
              </p>
              <h3 className="mt-1 font-display text-xl font-bold text-[#F3EEFC]">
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
              className="ln-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              New Quiz
            </button>
          </div>

          {submitted && result && (
            <div className="ln-card-gradient rounded-2xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#DCCBFA]">Quiz Complete</p>
                  <p className="mt-1 font-display text-2xl font-bold text-[#F3EEFC] tabular-nums">
                    {result.score} / {result.totalQuestions} correct ({result.percentage}%)
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 text-xs">
                  {Object.entries(result.topicBreakdown).map(([topic, stats]) => (
                    <div key={topic} className="rounded-xl border border-[#DCCBFA]/25 bg-[#100E1C]/65 px-3 py-2">
                      <span className="font-semibold text-[#F3EEFC]">{topic}</span>:{' '}
                      <span className="font-mono text-[#DCCBFA] tabular-nums">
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
                <fieldset key={q.id} className="rounded-2xl border border-[#302642] bg-[#12101F]/80 p-5">
                  <legend className="px-2 text-xs font-medium text-[#A66AFF]">
                    Question {qIdx + 1} · {q.subtopic}
                  </legend>
                  <p className="mt-1 font-display text-base font-semibold text-[#F3EEFC]">
                    {q.question}
                  </p>

                  <div className="mt-4 space-y-2.5">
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
                          className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all ${
                            showRight
                              ? 'border-[#A66AFF] bg-[#261A3D] text-[#F3EEFC] ring-1 ring-[#DCCBFA]/45'
                              : showWrong
                              ? 'border-[#E2A8F0]/55 bg-[#2E1436] text-[#DCCBFA]'
                              : chosen
                              ? 'border-[#A66AFF] bg-[#54227F]/45 text-[#F3EEFC]'
                              : 'border-[#302642] bg-[#171326] text-[#F3EEFC]/90 hover:border-[#A66AFF]/45 hover:bg-[#261A3D]/60'
                          }`}
                        >
                          <span>{opt}</span>
                          {showRight && (
                            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#DCCBFA]">
                              <CheckCircle2 className="h-4 w-4 text-[#A66AFF]" aria-hidden="true" />
                              Correct
                            </span>
                          )}
                          {showWrong && (
                            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#E2A8F0]">
                              <XCircle className="h-4 w-4 text-[#E2A8F0]" aria-hidden="true" />
                              Incorrect
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {submitted && (
                    <p className="mt-4 rounded-xl border border-[#302642] bg-[#171326] p-3 text-xs leading-relaxed text-[#AAA0BD]">
                      <strong className="text-[#DCCBFA]">Explanation:</strong> {q.explanation}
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
                className="ln-btn-primary rounded-xl px-6 py-3 text-sm font-semibold disabled:opacity-50"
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
