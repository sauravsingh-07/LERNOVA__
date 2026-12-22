export type PageId =
  | 'landing'
  | 'auth'
  | 'dashboard'
  | 'studio'
  | 'pdf'
  | 'tts'
  | 'multilingual'
  | 'tutor'
  | 'quiz'
  | 'image'
  | 'progress'
  | 'settings';

export type ComprehensionLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type QuizDifficulty = 'easy' | 'medium' | 'hard';
export type FontMode = 'standard' | 'dyslexia' | 'hyperlegible';
export type ReaderBg = 'default' | 'warm' | 'mint' | 'sky' | 'dark';
export type ThemeMode = 'light' | 'dark';

export interface AccessibilitySettings {
  fontSize: number;
  fontMode: FontMode;
  lineSpacing: number;
  letterSpacing: number;
  highContrast: boolean;
  readerBg: ReaderBg;
  theme: ThemeMode;
  ttsSpeed: number;
  ttsVoice: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  preferredLanguage: string;
  dailyGoalMinutes: number;
  photoURL?: string;
}

export interface SavedNote {
  id: string;
  title: string;
  content: string;
  language: string;
  level: string;
  category: string;
  sourceType: 'simplify' | 'translate' | 'pdf' | 'image' | 'manual';
  createdAt: string;
  offlineSaved?: boolean;
}

export interface StudyDocument {
  id: string;
  title: string;
  fileName: string;
  mimeType: string;
  pageCount: number;
  extractedText: string;
  summary: string;
  keyTopics: string[];
  createdAt: string;
  offlineSaved?: boolean;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  subtopic: string;
}

export interface QuizAttempt {
  id: string;
  topic: string;
  difficulty: QuizDifficulty;
  language: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  completedAt: string;
  topicBreakdown?: Record<string, { correct: number; total: number }>;
}

export interface StudySession {
  id: string;
  mode: 'focus' | 'reading' | 'quiz' | 'tutor' | 'simplify' | 'image';
  topic: string;
  durationMinutes: number;
  createdAt: string;
}

export interface SimplifyResult {
  title: string;
  shortSummary: string;
  explanation: string;
  realWorldExamples: string[];
  keyPoints: string[];
  stepByStep: string[];
  readingTimeMinutes: number;
}

export interface TranslateResult {
  detectedSourceLanguage: string;
  translatedText: string;
  simpleExplanation: string;
  pronunciationTip?: string;
  glossary: { term: string; translatedTerm: string; meaning: string }[];
}

export interface DocumentAnalysisResult {
  overview: string;
  chapterSummaries: { heading: string; pageReference: string; summary: string }[];
  importantTopics: string[];
  difficultParagraphs: { pageReference: string; originalConcept: string; plainExplanation: string }[];
  suggestedQuestions: string[];
}

export interface DocumentAnswerResult {
  answer: string;
  sourceType: 'document' | 'general' | 'mixed';
  pageReferences: string[];
  documentExcerptNote: string;
  followUpQuestions: string[];
}

export interface ImageExplainResult {
  title: string;
  simpleExplanation: string;
  labels: { label: string; description: string }[];
  stepByStep: string[];
  audioDescription: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  meta?: {
    sourceType?: 'document' | 'general' | 'mixed';
    pageReferences?: string[];
    documentExcerptNote?: string;
    followUpQuestions?: string[];
  };
}

export interface VoiceCommandMatch {
  action: 'navigate' | 'tts' | 'language' | 'theme' | 'focus' | 'unknown';
  page?: PageId;
  ttsAction?: 'play' | 'pause' | 'stop';
  language?: string;
  theme?: ThemeMode;
  label: string;
}
