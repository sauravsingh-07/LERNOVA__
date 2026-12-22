import type {
  QuizAttempt,
  QuizQuestion,
  StudySession,
  VoiceCommandMatch,
} from '../types';

/**
 * Splits educational text into clean readable sentences for TTS sentence highlighting.
 */
export function splitIntoSentences(text: string): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  const matches = cleaned.match(/[^.!?।؟]+[.!?।؟]*(\s|$)/g);
  if (!matches) return [cleaned];
  return matches.map((s) => s.trim()).filter((s) => s.length > 0);
}

/**
 * Scores a quiz submission and computes topic-wise accuracy.
 */
export function scoreQuizAttempt(
  questions: QuizQuestion[],
  answers: Record<string, number>,
): {
  score: number;
  totalQuestions: number;
  percentage: number;
  topicBreakdown: Record<string, { correct: number; total: number }>;
} {
  let score = 0;
  const topicBreakdown: Record<string, { correct: number; total: number }> = {};

  for (const q of questions) {
    const topic = q.subtopic?.trim() || 'General';
    if (!topicBreakdown[topic]) {
      topicBreakdown[topic] = { correct: 0, total: 0 };
    }
    topicBreakdown[topic].total += 1;

    if (answers[q.id] === q.correctIndex) {
      score += 1;
      topicBreakdown[topic].correct += 1;
    }
  }

  const totalQuestions = questions.length;
  const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

  return { score, totalQuestions, percentage, topicBreakdown };
}

/**
 * Calculates consecutive learning streak in days (ending today or yesterday).
 */
export function computeLearningStreak(sessions: StudySession[], now = new Date()): number {
  if (sessions.length === 0) return 0;

  const toDayKey = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  const activeDays = new Set<string>();
  for (const s of sessions) {
    const dt = new Date(s.createdAt);
    if (!Number.isNaN(dt.getTime())) {
      activeDays.add(toDayKey(dt));
    }
  }

  const cursor = new Date(now);
  cursor.setHours(12, 0, 0, 0);

  if (!activeDays.has(toDayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!activeDays.has(toDayKey(cursor))) {
      return 0;
    }
  }

  let streak = 0;
  while (activeDays.has(toDayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

/**
 * Aggregates study minutes logged today and total minutes overall.
 */
export function computeStudyTotals(sessions: StudySession[], dailyGoalMinutes: number, now = new Date()) {
  const sameDay = (iso: string) => {
    const dt = new Date(iso);
    return (
      dt.getFullYear() === now.getFullYear() &&
      dt.getMonth() === now.getMonth() &&
      dt.getDate() === now.getDate()
    );
  };

  let todayMinutes = 0;
  let totalMinutes = 0;
  const byMode: Record<string, number> = {};

  for (const s of sessions) {
    const mins = Math.max(0, Math.round(s.durationMinutes || 0));
    totalMinutes += mins;
    if (sameDay(s.createdAt)) todayMinutes += mins;
    byMode[s.mode] = (byMode[s.mode] ?? 0) + mins;
  }

  const safeGoal = Math.max(10, dailyGoalMinutes || 45);
  const goalPercent = Math.min(100, Math.round((todayMinutes / safeGoal) * 100));

  return { todayMinutes, totalMinutes, goalPercent, byMode };
}

/**
 * Computes average quiz score across attempts.
 */
export function computeAverageQuizScore(attempts: QuizAttempt[]): number {
  if (attempts.length === 0) return 0;
  const sum = attempts.reduce((acc, a) => acc + a.percentage, 0);
  return Math.round(sum / attempts.length);
}

/**
 * Computes achievement badges earned from learner milestones.
 */
export function computeAchievementBadges(params: {
  notesCount: number;
  docsCount: number;
  attempts: QuizAttempt[];
  streak: number;
  totalMinutes: number;
}) {
  const hasPerfectQuiz = params.attempts.some((a) => a.percentage >= 90);
  return [
    {
      id: 'first-note',
      title: 'Clear Thinker',
      description: 'Saved your first simplified note',
      earned: params.notesCount >= 1,
      progress: `${Math.min(params.notesCount, 1)}/1 note`,
    },
    {
      id: 'doc-explorer',
      title: 'PDF Explorer',
      description: 'Loaded a document in Ask Your PDF',
      earned: params.docsCount >= 1,
      progress: `${Math.min(params.docsCount, 1)}/1 doc`,
    },
    {
      id: 'quiz-ace',
      title: 'Quiz Achiever',
      description: 'Scored 90% or higher on a quiz',
      earned: hasPerfectQuiz,
      progress: hasPerfectQuiz ? 'Completed' : 'Target: 90%+',
    },
    {
      id: 'streak-3',
      title: 'Consistent Learner',
      description: 'Built a 3-day learning streak',
      earned: params.streak >= 3,
      progress: `${Math.min(params.streak, 3)}/3 days`,
    },
    {
      id: 'focus-60',
      title: 'Deep Focus',
      description: 'Logged 60+ minutes of study time',
      earned: params.totalMinutes >= 60,
      progress: `${Math.min(params.totalMinutes, 60)}/60 min`,
    },
  ];
}

/**
 * Maps natural-language voice commands into structured app actions.
 */
export function parseVoiceCommand(rawTranscript: string): VoiceCommandMatch {
  const cmd = rawTranscript.toLowerCase().trim();
  if (!cmd) {
    return { action: 'unknown', label: 'No speech detected' };
  }

  if (/(dashboard|home|overview)/.test(cmd)) {
    return { action: 'navigate', page: 'dashboard', label: 'Opening Dashboard' };
  }
  if (/(studio|simplify|explain text)/.test(cmd)) {
    return { action: 'navigate', page: 'studio', label: 'Opening AI Learning Studio' };
  }
  if (/(pdf|document|ask your pdf|upload)/.test(cmd)) {
    return { action: 'navigate', page: 'pdf', label: 'Opening PDF Reader' };
  }
  if (/(tutor|buddy|chat|assistant)/.test(cmd)) {
    return { action: 'navigate', page: 'tutor', label: 'Opening AI Tutor Chat' };
  }
  if (/(quiz|test|practice)/.test(cmd)) {
    return { action: 'navigate', page: 'quiz', label: 'Opening Smart Quiz Center' };
  }
  if (/(image|diagram|photo|picture)/.test(cmd)) {
    return { action: 'navigate', page: 'image', label: 'Opening Image-to-Explanation' };
  }
  if (/(progress|stats|analytics|streak)/.test(cmd)) {
    return { action: 'navigate', page: 'progress', label: 'Opening Progress Dashboard' };
  }
  if (/(setting|accessibility|profile|contrast|dyslex)/.test(cmd)) {
    return { action: 'navigate', page: 'settings', label: 'Opening Accessibility Settings' };
  }
  if (/(multilingual|translate|language hub)/.test(cmd)) {
    return { action: 'navigate', page: 'multilingual', label: 'Opening Multilingual Hub' };
  }
  if (/(focus mode|distraction)/.test(cmd)) {
    return { action: 'focus', label: 'Toggling Focus Mode' };
  }
  if (/(start reading|read aloud|play audio|speak)/.test(cmd)) {
    return { action: 'tts', ttsAction: 'play', label: 'Starting Text-to-Speech Reader' };
  }
  if (/(pause reading|pause audio|stop reading|stop)/.test(cmd)) {
    return { action: 'tts', ttsAction: 'pause', label: 'Pausing audio playback' };
  }
  if (/dark mode/.test(cmd)) {
    return { action: 'theme', theme: 'dark', label: 'Switching to Dark Mode' };
  }
  if (/light mode/.test(cmd)) {
    return { action: 'theme', theme: 'light', label: 'Switching to Light Mode' };
  }

  const languageMatches: Array<[RegExp, string]> = [
    [/hindi/, 'Hindi'],
    [/telugu/, 'Telugu'],
    [/bengali|bangla/, 'Bengali'],
    [/tamil/, 'Tamil'],
    [/spanish/, 'Spanish'],
    [/french/, 'French'],
    [/german/, 'German'],
    [/arabic/, 'Arabic'],
    [/japanese/, 'Japanese'],
    [/english/, 'English'],
  ];

  for (const [pattern, lang] of languageMatches) {
    if (pattern.test(cmd)) {
      return { action: 'language', language: lang, label: `Switching language to ${lang}` };
    }
  }

  if (/(reader|listen|audio|tts)/.test(cmd)) {
    return { action: 'navigate', page: 'tts', label: 'Opening Text-to-Speech Reader' };
  }

  return { action: 'unknown', label: `Unrecognized command: "${rawTranscript.trim()}"` };
}

/**
 * Formats seconds into MM:SS with leading zeros for timers.
 */
export function formatTimerMMSS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
