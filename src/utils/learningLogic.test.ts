import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeAchievementBadges,
  computeAverageQuizScore,
  computeLearningStreak,
  computeStudyTotals,
  formatTimerMMSS,
  parseVoiceCommand,
  scoreQuizAttempt,
  splitIntoSentences,
} from './learningLogic';

test('splitIntoSentences handles standard and multilingual punctuation', () => {
  const sentences = splitIntoSentences('Photosynthesis uses sunlight. Plants absorb CO2! Do they release oxygen?');
  assert.equal(sentences.length, 3);
  assert.equal(sentences[0], 'Photosynthesis uses sunlight.');
  assert.equal(splitIntoSentences('').length, 0);
});

test('scoreQuizAttempt calculates total score, percentage, and topic breakdown', () => {
  const questions = [
    { id: 'q1', question: 'Q1', options: ['A', 'B', 'C', 'D'], correctIndex: 1, explanation: 'E1', subtopic: 'Biology' },
    { id: 'q2', question: 'Q2', options: ['A', 'B', 'C', 'D'], correctIndex: 0, explanation: 'E2', subtopic: 'Biology' },
    { id: 'q3', question: 'Q3', options: ['A', 'B', 'C', 'D'], correctIndex: 2, explanation: 'E3', subtopic: 'Chemistry' },
  ];
  const result = scoreQuizAttempt(questions, { q1: 1, q2: 3, q3: 2 });
  assert.equal(result.score, 2);
  assert.equal(result.totalQuestions, 3);
  assert.equal(result.percentage, 67);
  assert.deepEqual(result.topicBreakdown.Biology, { correct: 1, total: 2 });
  assert.deepEqual(result.topicBreakdown.Chemistry, { correct: 1, total: 1 });
});

test('computeLearningStreak counts consecutive days ending today', () => {
  const now = new Date('2026-12-22T15:00:00Z');
  const sessions = [
    { id: '1', mode: 'focus' as const, topic: 'Math', durationMinutes: 20, createdAt: '2026-12-22T10:00:00Z' },
    { id: '2', mode: 'reading' as const, topic: 'Bio', durationMinutes: 15, createdAt: '2026-12-21T10:00:00Z' },
    { id: '3', mode: 'quiz' as const, topic: 'Hist', durationMinutes: 10, createdAt: '2026-12-20T10:00:00Z' },
    { id: '4', mode: 'focus' as const, topic: 'Old', durationMinutes: 30, createdAt: '2026-12-10T10:00:00Z' },
  ];
  assert.equal(computeLearningStreak(sessions, now), 3);
});

test('computeStudyTotals and badges aggregate accurately', () => {
  const now = new Date('2026-12-22T15:00:00Z');
  const sessions = [
    { id: '1', mode: 'focus' as const, topic: 'A', durationMinutes: 30, createdAt: '2026-12-22T11:00:00Z' },
    { id: '2', mode: 'reading' as const, topic: 'B', durationMinutes: 40, createdAt: '2026-12-21T11:00:00Z' },
  ];
  const totals = computeStudyTotals(sessions, 60, now);
  assert.equal(totals.todayMinutes, 30);
  assert.equal(totals.totalMinutes, 70);
  assert.equal(totals.goalPercent, 50);

  const avg = computeAverageQuizScore([
    { id: '1', topic: 'T', difficulty: 'easy', language: 'English', score: 4, totalQuestions: 5, percentage: 80, completedAt: '2026-12-22' },
    { id: '2', topic: 'T', difficulty: 'easy', language: 'English', score: 5, totalQuestions: 5, percentage: 100, completedAt: '2026-12-22' },
  ]);
  assert.equal(avg, 90);

  const badges = computeAchievementBadges({
    notesCount: 2,
    docsCount: 1,
    attempts: [{ id: '2', topic: 'T', difficulty: 'easy', language: 'English', score: 5, totalQuestions: 5, percentage: 100, completedAt: '2026-12-22' }],
    streak: 3,
    totalMinutes: 70,
  });
  assert.equal(badges.every((b) => b.earned), true);
});

test('parseVoiceCommand handles navigation, language, tts, theme, and unknown commands', () => {
  assert.deepEqual(parseVoiceCommand('open dashboard').page, 'dashboard');
  assert.deepEqual(parseVoiceCommand('Start a quiz please').page, 'quiz');
  assert.deepEqual(parseVoiceCommand('open AI tutor').page, 'tutor');
  assert.deepEqual(parseVoiceCommand('change language to Telugu').language, 'Telugu');
  assert.deepEqual(parseVoiceCommand('start reading').ttsAction, 'play');
  assert.deepEqual(parseVoiceCommand('switch to dark mode').theme, 'dark');
  assert.equal(parseVoiceCommand('toggle focus mode').action, 'focus');
  assert.equal(parseVoiceCommand('banana rocket').action, 'unknown');
});

test('formatTimerMMSS pads minutes and seconds', () => {
  assert.equal(formatTimerMMSS(1500), '25:00');
  assert.equal(formatTimerMMSS(65), '01:05');
  assert.equal(formatTimerMMSS(-4), '00:00');
});
