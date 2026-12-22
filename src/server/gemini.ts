import { GoogleGenAI } from '@google/genai';

const MODEL_TEXT = 'gemini-helium';

export class GeminiServiceError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 500, code = 'GEMINI_ERROR') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

let cachedClient: GoogleGenAI | null = null;
let cachedKey = '';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim() ?? '';
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new GeminiServiceError(
      'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets to enable live Gemini AI responses.',
      503,
      'MISSING_API_KEY',
    );
  }
  if (!cachedClient || cachedKey !== apiKey) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
    cachedKey = apiKey;
  }
  return cachedClient;
}

function classifyGeminiError(error: unknown): GeminiServiceError {
  if (error instanceof GeminiServiceError) return error;
  const rawMessage = error instanceof Error ? error.message : String(error);
  const statusHint =
    typeof error === 'object' && error !== null && 'status' in error
      ? Number((error as { status?: unknown }).status)
      : NaN;

  if (statusHint === 403 || rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('API_KEY_INVALID')) {
    return new GeminiServiceError(
      'Gemini API key was rejected. Please verify GEMINI_API_KEY in Settings > Secrets.',
      403,
      'INVALID_API_KEY',
    );
  }
  if (statusHint === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return new GeminiServiceError(
      'AI request quota has been reached temporarily. Please wait a moment and try again.',
      429,
      'RATE_LIMITED',
    );
  }
  if (statusHint === 404 || rawMessage.includes('NOT_FOUND')) {
    return new GeminiServiceError(
      'The configured AI model is currently unavailable. Please retry in a moment.',
      404,
      'MODEL_NOT_FOUND',
    );
  }
  return new GeminiServiceError(
    'Unable to complete the AI request right now. Please try again.',
    502,
    'UPSTREAM_ERROR',
  );
}

async function withRetry<T>(fn: () => Promise<T>, attempts = 2): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const classified = classifyGeminiError(error);
      if (classified.status < 500 && classified.status !== 429) {
        throw classified;
      }
      if (i < attempts - 1) {
        await new Promise((resolve) => setTimeout(resolve, 600 * (i + 1)));
      }
    }
  }
  throw classifyGeminiError(lastError);
}

function safeParseJson<T>(raw: string | undefined, fallbackError: string): T {
  const cleaned = (raw ?? '').trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  if (!cleaned) {
    throw new GeminiServiceError(fallbackError, 502, 'EMPTY_RESPONSE');
  }
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    throw new GeminiServiceError(fallbackError, 502, 'MALFORMED_JSON');
  }
}

export async function simplifyTextWithGemini(input: {
  text: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  language: string;
}) {
  const ai = getGeminiClient();
  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: MODEL_TEXT,
      system_instruction:
        'You are LERNOVA, an inclusive educational accessibility specialist. Transform complex educational content into crystal-clear, accessible explanations tailored precisely to the requested comprehension level and language. Use warm, respectful, plain prose with zero jargon at Beginner level. Return strictly valid JSON matching the schema.',
      input: [
        `Target Language: ${input.language}`,
        `Comprehension Level: ${input.level}`,
        'Study Content:',
        input.text,
      ].join('\n\n'),
      store: false,
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string', description: 'Short descriptive title for the topic.' },
            shortSummary: { type: 'string', description: '2-3 sentence plain-language summary.' },
            explanation: { type: 'string', description: 'Complete simplified explanation at the requested level.' },
            realWorldExamples: {
              type: 'array',
              items: { type: 'string' },
              description: '2-3 concrete everyday examples.',
            },
            keyPoints: {
              type: 'array',
              items: { type: 'string' },
              description: '4-6 memorable key takeaways.',
            },
            stepByStep: {
              type: 'array',
              items: { type: 'string' },
              description: 'Clear numbered step-by-step mental model steps.',
            },
            readingTimeMinutes: { type: 'integer', description: 'Estimated reading time in minutes.' },
          },
          required: [
            'title',
            'shortSummary',
            'explanation',
            'realWorldExamples',
            'keyPoints',
            'stepByStep',
            'readingTimeMinutes',
          ],
        },
      },
    }),
  );

  return safeParseJson<{
    title: string;
    shortSummary: string;
    explanation: string;
    realWorldExamples: string[];
    keyPoints: string[];
    stepByStep: string[];
    readingTimeMinutes: number;
  }>(interaction.output_text, 'Could not parse simplified explanation from Gemini.');
}

export async function translateWithGemini(input: {
  text: string;
  sourceLanguage: string;
  targetLanguage: string;
  includeExplanation: boolean;
}) {
  const ai = getGeminiClient();
  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: MODEL_TEXT,
      system_instruction:
        'You are LERNOVA Multilingual Learning Hub. Provide accurate, natural, student-friendly translations that preserve educational meaning (never stiff word-for-word machine output). Include key vocabulary terms with simple meanings in the target language.',
      input: [
        `Source Language: ${input.sourceLanguage}`,
        `Target Language: ${input.targetLanguage}`,
        `Include Conceptual Explanation: ${input.includeExplanation ? 'Yes' : 'No'}`,
        'Text to translate:',
        input.text,
      ].join('\n\n'),
      store: false,
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            detectedSourceLanguage: { type: 'string' },
            translatedText: { type: 'string' },
            simpleExplanation: { type: 'string' },
            pronunciationTip: { type: 'string' },
            glossary: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  term: { type: 'string' },
                  translatedTerm: { type: 'string' },
                  meaning: { type: 'string' },
                },
                required: ['term', 'translatedTerm', 'meaning'],
              },
            },
          },
          required: ['detectedSourceLanguage', 'translatedText', 'simpleExplanation', 'glossary'],
        },
      },
    }),
  );

  return safeParseJson<{
    detectedSourceLanguage: string;
    translatedText: string;
    simpleExplanation: string;
    pronunciationTip?: string;
    glossary: { term: string; translatedTerm: string; meaning: string }[];
  }>(interaction.output_text, 'Could not parse translation result from Gemini.');
}

export async function analyzeDocumentWithGemini(input: {
  title: string;
  text: string;
  pageCount: number;
  language: string;
}) {
  const ai = getGeminiClient();
  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: MODEL_TEXT,
      system_instruction:
        'You are LERNOVA Ask Your PDF Document Analyzer. Analyze ONLY the supplied document text. Extract page markers like [Page N] when present. Clearly separate document-grounded summary and topics from helpful plain-language glosses.',
      input: [
        `Document Title: ${input.title}`,
        `Total Pages: ${input.pageCount}`,
        `Output Language: ${input.language}`,
        'Document Content:',
        input.text,
      ].join('\n\n'),
      store: false,
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            overview: { type: 'string', description: 'Clear executive overview of the document.' },
            chapterSummaries: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  heading: { type: 'string' },
                  pageReference: { type: 'string' },
                  summary: { type: 'string' },
                },
                required: ['heading', 'pageReference', 'summary'],
              },
            },
            importantTopics: {
              type: 'array',
              items: { type: 'string' },
            },
            difficultParagraphs: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  pageReference: { type: 'string' },
                  originalConcept: { type: 'string' },
                  plainExplanation: { type: 'string' },
                },
                required: ['pageReference', 'originalConcept', 'plainExplanation'],
              },
            },
            suggestedQuestions: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          required: [
            'overview',
            'chapterSummaries',
            'importantTopics',
            'difficultParagraphs',
            'suggestedQuestions',
          ],
        },
      },
    }),
  );

  return safeParseJson<{
    overview: string;
    chapterSummaries: { heading: string; pageReference: string; summary: string }[];
    importantTopics: string[];
    difficultParagraphs: { pageReference: string; originalConcept: string; plainExplanation: string }[];
    suggestedQuestions: string[];
  }>(interaction.output_text, 'Could not parse document analysis from Gemini.');
}

export async function askDocumentWithGemini(input: {
  documentTitle: string;
  documentText: string;
  question: string;
  language: string;
  history: { role: 'user' | 'assistant'; content: string }[];
}) {
  const ai = getGeminiClient();
  const formattedHistory = input.history
    .slice(-8)
    .map((m) => `${m.role === 'user' ? 'Student' : 'Tutor'}: ${m.content}`)
    .join('\n');

  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: MODEL_TEXT,
      system_instruction: [
        'You are LERNOVA Ask Your PDF Tutor.',
        'Always strictly distinguish between information explicitly found in the uploaded document vs. supplemental general knowledge.',
        'Set sourceType to "document" when answered directly from the document, "general" when not in the document, or "mixed" when combining both.',
        'Cite page markers like "Page 2" whenever available in the text. Respond in the requested language.',
      ].join(' '),
      input: [
        `Language: ${input.language}`,
        `Document Title: ${input.documentTitle}`,
        'Document Text:',
        input.documentText,
        formattedHistory ? `Conversation History:\n${formattedHistory}` : '',
        `Student Question: ${input.question}`,
      ]
        .filter(Boolean)
        .join('\n\n'),
      store: false,
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            answer: { type: 'string' },
            sourceType: { type: 'string', description: 'Must be document, general, or mixed' },
            pageReferences: { type: 'array', items: { type: 'string' } },
            documentExcerptNote: { type: 'string', description: 'Clarifies what came from document vs general knowledge.' },
            followUpQuestions: { type: 'array', items: { type: 'string' } },
          },
          required: ['answer', 'sourceType', 'pageReferences', 'documentExcerptNote', 'followUpQuestions'],
        },
      },
    }),
  );

  return safeParseJson<{
    answer: string;
    sourceType: 'document' | 'general' | 'mixed';
    pageReferences: string[];
    documentExcerptNote: string;
    followUpQuestions: string[];
  }>(interaction.output_text, 'Could not parse document answer from Gemini.');
}

export async function generateQuizWithGemini(input: {
  material: string;
  difficulty: 'easy' | 'medium' | 'hard';
  language: string;
  questionCount: number;
  topic?: string;
}) {
  const ai = getGeminiClient();
  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: MODEL_TEXT,
      system_instruction:
        'You are LERNOVA Smart Quiz Generator. Build fair, accurate, pedagogically strong multiple-choice questions strictly in the requested language and difficulty level. Every question must have exactly 4 distinct options, a valid correctIndex (0-3), a helpful explanation of why the answer is right, and a concise sub-topic label.',
      input: [
        `Topic Hint: ${input.topic || 'Extract from study material'}`,
        `Language: ${input.language}`,
        `Difficulty: ${input.difficulty}`,
        `Exact Number of Questions: ${input.questionCount}`,
        'Study Material / Topic:',
        input.material,
      ].join('\n\n'),
      store: false,
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            topic: { type: 'string' },
            difficulty: { type: 'string' },
            language: { type: 'string' },
            questions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  question: { type: 'string' },
                  options: { type: 'array', items: { type: 'string' } },
                  correctIndex: { type: 'integer' },
                  explanation: { type: 'string' },
                  subtopic: { type: 'string' },
                },
                required: ['id', 'question', 'options', 'correctIndex', 'explanation', 'subtopic'],
              },
            },
          },
          required: ['topic', 'difficulty', 'language', 'questions'],
        },
      },
    }),
  );

  return safeParseJson<{
    topic: string;
    difficulty: string;
    language: string;
    questions: {
      id: string;
      question: string;
      options: string[];
      correctIndex: number;
      explanation: string;
      subtopic: string;
    }[];
  }>(interaction.output_text, 'Could not parse generated quiz from Gemini.');
}

export async function explainImageWithGemini(input: {
  imageBase64: string;
  mimeType: 'image/png' | 'image/jpeg' | 'image/webp' | 'image/gif';
  question?: string;
  language: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
}) {
  const ai = getGeminiClient();
  const cleanBase64 = input.imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');

  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: MODEL_TEXT,
      system_instruction:
        'You are LERNOVA Visual Accessibility Educator. Inspect diagrams, charts, textbook figures, and illustrations carefully. Produce an inclusive plain-language explanation, extract visible labels with roles, explain the diagram step by step, and provide a smooth audio description suitable for screen readers and blind/low-vision learners.',
      input: [
        {
          type: 'image',
          mime_type: input.mimeType,
          data: cleanBase64,
        },
        {
          type: 'text',
          text: [
            `Language: ${input.language}`,
            `Explanation Level: ${input.level}`,
            input.question
              ? `Specific learner question: ${input.question}`
              : 'Explain this educational image clearly for a student.',
          ].join('\n'),
        },
      ],
      store: false,
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            simpleExplanation: { type: 'string' },
            labels: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  label: { type: 'string' },
                  description: { type: 'string' },
                },
                required: ['label', 'description'],
              },
            },
            stepByStep: { type: 'array', items: { type: 'string' } },
            audioDescription: { type: 'string', description: 'Natural narration script for screen-reader and TTS accessibility.' },
          },
          required: ['title', 'simpleExplanation', 'labels', 'stepByStep', 'audioDescription'],
        },
      },
    }),
  );

  return safeParseJson<{
    title: string;
    simpleExplanation: string;
    labels: { label: string; description: string }[];
    stepByStep: string[];
    audioDescription: string;
  }>(interaction.output_text, 'Could not parse image explanation from Gemini.');
}

export async function chatWithTutorGemini(input: {
  message: string;
  language: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  hintsFirst: boolean;
  subject: string;
  history: { role: 'user' | 'assistant'; content: string }[];
}) {
  const ai = getGeminiClient();
  const formattedHistory = input.history
    .slice(-12)
    .map((m) => `${m.role === 'user' ? 'Student' : 'Lernova Tutor'}: ${m.content}`)
    .join('\n\n');

  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: MODEL_TEXT,
      system_instruction: [
        `You are LERNOVA AI Study Buddy, a patient and encouraging inclusive tutor for ${input.subject}.`,
        `Respond in ${input.language} tailored for a ${input.level} learner.`,
        input.hintsFirst
          ? 'Guide the learner with a helpful hint and reasoning step FIRST before revealing final answers to practice problems.'
          : 'Explain clearly with direct worked answers, simple language, and relatable everyday examples.',
        'Keep paragraphs crisp and scannable for dyslexic and screen-reader users.',
      ].join(' '),
      input: [
        formattedHistory ? `Recent Conversation:\n${formattedHistory}` : '',
        `Student: ${input.message}`,
      ]
        .filter(Boolean)
        .join('\n\n'),
      store: false,
    }),
  );

  const reply = interaction.output_text?.trim();
  if (!reply) {
    throw new GeminiServiceError('No response text returned from Gemini.', 502, 'EMPTY_RESPONSE');
  }
  return { reply };
}

export function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim() ?? '';
  return Boolean(key && key !== 'MY_GEMINI_API_KEY');
}
