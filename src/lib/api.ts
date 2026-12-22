import type {
  ComprehensionLevel,
  DocumentAnalysisResult,
  DocumentAnswerResult,
  ImageExplainResult,
  QuizDifficulty,
  QuizQuestion,
  SimplifyResult,
  TranslateResult,
} from '../types';

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}.`);
  }
  return data;
}

export const aiApi = {
  simplify: (payload: { text: string; level: ComprehensionLevel; language: string }) =>
    postJson<SimplifyResult>('/api/ai/simplify', payload),

  translate: (payload: {
    text: string;
    sourceLanguage: string;
    targetLanguage: string;
    includeExplanation: boolean;
  }) => postJson<TranslateResult>('/api/ai/translate', payload),

  analyzeDocument: (payload: {
    title: string;
    text: string;
    pageCount: number;
    language: string;
  }) => postJson<DocumentAnalysisResult>('/api/ai/pdf-analyze', payload),

  askDocument: (payload: {
    documentTitle: string;
    documentText: string;
    question: string;
    language: string;
    history: { role: 'user' | 'assistant'; content: string }[];
  }) => postJson<DocumentAnswerResult>('/api/ai/pdf-ask', payload),

  generateQuiz: (payload: {
    material: string;
    difficulty: QuizDifficulty;
    language: string;
    questionCount: number;
    topic?: string;
  }) =>
    postJson<{
      topic: string;
      difficulty: QuizDifficulty;
      language: string;
      questions: QuizQuestion[];
    }>('/api/ai/quiz', payload),

  explainImage: (payload: {
    imageBase64: string;
    mimeType: 'image/png' | 'image/jpeg' | 'image/webp' | 'image/gif';
    question?: string;
    language: string;
    level: ComprehensionLevel;
  }) => postJson<ImageExplainResult>('/api/ai/image-explain', payload),

  tutorChat: (payload: {
    message: string;
    language: string;
    level: ComprehensionLevel;
    hintsFirst: boolean;
    subject: string;
    history: { role: 'user' | 'assistant'; content: string }[];
  }) => postJson<{ reply: string }>('/api/ai/tutor', payload),

  health: async () => {
    const res = await fetch('/api/health');
    if (!res.ok) return { aiConfigured: false, databaseConfigured: false };
    return (await res.json()) as { aiConfigured: boolean; databaseConfigured: boolean };
  },
};
