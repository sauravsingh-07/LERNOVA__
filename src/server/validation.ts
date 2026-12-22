import { z } from 'zod';

export const SUPPORTED_LANGUAGES = [
  'English',
  'Hindi',
  'Telugu',
  'Bengali',
  'Tamil',
  'Spanish',
  'French',
  'German',
  'Arabic',
  'Japanese',
] as const;

export const LEVELS = ['Beginner', 'Intermediate', 'Advanced'] as const;
export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;

export const simplifySchema = z.object({
  text: z.string().trim().min(10, 'Please enter at least 10 characters of study material.').max(20000),
  level: z.enum(LEVELS).default('Beginner'),
  language: z.string().trim().min(2).max(40).default('English'),
});

export const translateSchema = z.object({
  text: z.string().trim().min(2, 'Please provide text to translate.').max(20000),
  sourceLanguage: z.string().trim().min(2).max(40).default('Auto-detect'),
  targetLanguage: z.string().trim().min(2).max(40).default('Hindi'),
  includeExplanation: z.boolean().default(true),
});

export const pdfAnalyzeSchema = z.object({
  title: z.string().trim().min(1).max(160).default('Study Document'),
  text: z.string().trim().min(20, 'Document text is too short to analyze.').max(60000),
  pageCount: z.number().int().min(1).max(500).default(1),
  language: z.string().trim().min(2).max(40).default('English'),
});

export const pdfAskSchema = z.object({
  documentTitle: z.string().trim().min(1).max(160).default('Study Document'),
  documentText: z.string().trim().min(20).max(60000),
  question: z.string().trim().min(3, 'Please enter a question.').max(2000),
  language: z.string().trim().min(2).max(40).default('English'),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(4000),
      }),
    )
    .max(12)
    .default([]),
});

export const quizGenerateSchema = z.object({
  material: z.string().trim().min(20, 'Please enter study material or a topic (at least 20 characters).').max(30000),
  difficulty: z.enum(DIFFICULTIES).default('medium'),
  language: z.string().trim().min(2).max(40).default('English'),
  questionCount: z.number().int().min(3).max(10).default(5),
  topic: z.string().trim().max(120).optional(),
});

export const imageExplainSchema = z.object({
  imageBase64: z.string().trim().min(100, 'Valid image data is required.').max(8_000_000),
  mimeType: z.enum(['image/png', 'image/jpeg', 'image/webp', 'image/gif']).default('image/jpeg'),
  question: z.string().trim().max(1000).optional(),
  language: z.string().trim().min(2).max(40).default('English'),
  level: z.enum(LEVELS).default('Beginner'),
});

export const tutorChatSchema = z.object({
  message: z.string().trim().min(1, 'Please type a message.').max(4000),
  language: z.string().trim().min(2).max(40).default('English'),
  level: z.enum(LEVELS).default('Beginner'),
  hintsFirst: z.boolean().default(true),
  subject: z.string().trim().max(80).default('General Studies'),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(4000),
      }),
    )
    .max(20)
    .default([]),
});

export const profileUpdateSchema = z.object({
  displayName: z.string().trim().min(1).max(80).optional(),
  preferredLanguage: z.string().trim().min(2).max(40).optional(),
  dailyGoalMinutes: z.number().int().min(10).max(480).optional(),
});

export const settingsSchema = z.object({
  fontSize: z.number().int().min(12).max(28),
  fontMode: z.enum(['standard', 'dyslexia', 'hyperlegible']),
  lineSpacing: z.number().min(1.2).max(2.6),
  letterSpacing: z.number().min(0).max(0.25),
  highContrast: z.boolean(),
  readerBg: z.enum(['default', 'warm', 'mint', 'sky', 'dark']),
  theme: z.enum(['light', 'dark']),
  ttsSpeed: z.number().min(0.5).max(2.0),
  ttsVoice: z.string().max(160).default(''),
});

export const noteCreateSchema = z.object({
  title: z.string().trim().min(1).max(160),
  content: z.string().trim().min(1).max(30000),
  language: z.string().trim().min(2).max(40).default('English'),
  level: z.string().trim().min(2).max(30).default('Beginner'),
  category: z.string().trim().min(1).max(60).default('General'),
  sourceType: z.enum(['simplify', 'translate', 'pdf', 'image', 'manual']).default('manual'),
});

export const documentCreateSchema = z.object({
  title: z.string().trim().min(1).max(160),
  fileName: z.string().trim().min(1).max(160),
  mimeType: z.string().trim().min(1).max(80).default('application/pdf'),
  pageCount: z.number().int().min(1).max(500).default(1),
  extractedText: z.string().trim().min(10).max(120000),
  summary: z.string().max(10000).optional(),
  keyTopics: z.array(z.string().max(80)).max(20).optional(),
});

export const quizAttemptCreateSchema = z.object({
  topic: z.string().trim().min(1).max(160),
  difficulty: z.enum(DIFFICULTIES).default('medium'),
  language: z.string().trim().min(2).max(40).default('English'),
  score: z.number().int().min(0).max(100),
  totalQuestions: z.number().int().min(1).max(100),
  percentage: z.number().int().min(0).max(100),
  questions: z.array(z.record(z.string(), z.unknown())).max(30).default([]),
  answers: z.record(z.string(), z.number().int().min(-1).max(10)).default({}),
});

export const sessionCreateSchema = z.object({
  mode: z.enum(['focus', 'reading', 'quiz', 'tutor', 'simplify', 'image']).default('focus'),
  topic: z.string().trim().min(1).max(120).default('Study Session'),
  durationMinutes: z.number().int().min(1).max(600),
});
