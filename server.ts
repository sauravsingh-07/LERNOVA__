import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  GeminiServiceError,
  analyzeDocumentWithGemini,
  askDocumentWithGemini,
  chatWithTutorGemini,
  explainImageWithGemini,
  generateQuizWithGemini,
  isGeminiConfigured,
  simplifyTextWithGemini,
  translateWithGemini,
} from './src/server/gemini.ts';
import {
  documentCreateSchema,
  imageExplainSchema,
  noteCreateSchema,
  pdfAnalyzeSchema,
  pdfAskSchema,
  profileUpdateSchema,
  quizAttemptCreateSchema,
  quizGenerateSchema,
  sessionCreateSchema,
  settingsSchema,
  simplifySchema,
  translateSchema,
  tutorChatSchema,
} from './src/server/validation.ts';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  createDocumentForUser,
  createNoteForUser,
  createQuizAttemptForUser,
  createStudySessionForUser,
  deleteDocumentForUser,
  deleteNoteForUser,
  getAccessibilitySettingsForUid,
  getOrCreateUser,
  listDocumentsForUid,
  listNotesForUid,
  listQuizAttemptsForUid,
  listStudySessionsForUid,
  updateUserProfile,
  upsertAccessibilitySettings,
} from './src/db/repository.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Lightweight in-memory rate limiter for AI endpoints (per IP, 45 req / 5 min)
const aiRateBuckets = new Map<string, { count: number; resetAt: number }>();
const RATE_WINDOW_MS = 5 * 60 * 1000;
const RATE_MAX_REQUESTS = 45;

function aiRateLimiter(req: Request, res: Response, next: NextFunction): void {
  const now = Date.now();
  const key = req.ip || req.socket.remoteAddress || 'unknown';
  const entry = aiRateBuckets.get(key);
  if (!entry || now > entry.resetAt) {
    aiRateBuckets.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    next();
    return;
  }
  if (entry.count >= RATE_MAX_REQUESTS) {
    res.status(429).json({
      error: 'Too many AI requests in a short time. Please pause briefly and try again.',
    });
    return;
  }
  entry.count += 1;
  next();
}

function handleAiError(res: Response, error: unknown): void {
  if (error instanceof GeminiServiceError) {
    res.status(error.status).json({ error: error.message, code: error.code });
    return;
  }
  console.error('Unhandled AI route error:', error);
  res.status(500).json({ error: 'An unexpected server error occurred while contacting Gemini.' });
}

function handleDbError(res: Response, error: unknown, fallback: string): void {
  console.error(fallback, error);
  res.status(500).json({ error: error instanceof Error ? error.message : fallback });
}

function parsePositiveId(raw: string | string[]): number | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Baseline security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({ limit: '10mb' }));

  // Lightweight capability health endpoint (never returns secrets)
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      aiConfigured: isGeminiConfigured(),
      databaseConfigured: Boolean(process.env['SQL_HOST'] && process.env['SQL_DB_NAME']),
    });
  });

  // ---------------------------------------------------------------------------
  // AI Routes (server-side Gemini SDK — API key never leaves process.env)
  // ---------------------------------------------------------------------------

  app.post('/api/ai/simplify', aiRateLimiter, async (req, res) => {
    const parsed = simplifySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid simplification request.' });
      return;
    }
    try {
      const result = await simplifyTextWithGemini(parsed.data);
      res.json(result);
    } catch (error) {
      handleAiError(res, error);
    }
  });

  app.post('/api/ai/translate', aiRateLimiter, async (req, res) => {
    const parsed = translateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid translation request.' });
      return;
    }
    try {
      const result = await translateWithGemini(parsed.data);
      res.json(result);
    } catch (error) {
      handleAiError(res, error);
    }
  });

  app.post('/api/ai/pdf-analyze', aiRateLimiter, async (req, res) => {
    const parsed = pdfAnalyzeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid document analysis request.' });
      return;
    }
    try {
      const result = await analyzeDocumentWithGemini(parsed.data);
      res.json(result);
    } catch (error) {
      handleAiError(res, error);
    }
  });

  app.post('/api/ai/pdf-ask', aiRateLimiter, async (req, res) => {
    const parsed = pdfAskSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid document question request.' });
      return;
    }
    try {
      const result = await askDocumentWithGemini(parsed.data);
      res.json(result);
    } catch (error) {
      handleAiError(res, error);
    }
  });

  app.post('/api/ai/quiz', aiRateLimiter, async (req, res) => {
    const parsed = quizGenerateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid quiz generation request.' });
      return;
    }
    try {
      const result = await generateQuizWithGemini(parsed.data);
      res.json(result);
    } catch (error) {
      handleAiError(res, error);
    }
  });

  app.post('/api/ai/image-explain', aiRateLimiter, async (req, res) => {
    const parsed = imageExplainSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid image explanation request.' });
      return;
    }
    try {
      const result = await explainImageWithGemini(parsed.data);
      res.json(result);
    } catch (error) {
      handleAiError(res, error);
    }
  });

  app.post('/api/ai/tutor', aiRateLimiter, async (req, res) => {
    const parsed = tutorChatSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid tutor message.' });
      return;
    }
    try {
      const result = await chatWithTutorGemini(parsed.data);
      res.json(result);
    } catch (error) {
      handleAiError(res, error);
    }
  });

  // ---------------------------------------------------------------------------
  // Protected User Data Routes (Firebase Bearer token + Cloud SQL PostgreSQL)
  // ---------------------------------------------------------------------------

  app.get('/api/bootstrap', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      const name = typeof req.user!.name === 'string' ? req.user!.name : undefined;
      const profile = await getOrCreateUser(uid, email, name);
      const [settings, docs, userNotes, quizzes, sessions] = await Promise.all([
        getAccessibilitySettingsForUid(uid),
        listDocumentsForUid(uid),
        listNotesForUid(uid),
        listQuizAttemptsForUid(uid),
        listStudySessionsForUid(uid),
      ]);
      res.json({ profile, settings, documents: docs, notes: userNotes, quizAttempts: quizzes, studySessions: sessions });
    } catch (error) {
      handleDbError(res, error, 'Failed to load learner data.');
    }
  });

  app.patch('/api/profile', requireAuth, async (req: AuthRequest, res) => {
    const parsed = profileUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid profile data.' });
      return;
    }
    try {
      await getOrCreateUser(req.user!.uid, req.user!.email ?? '');
      const profile = await updateUserProfile(req.user!.uid, parsed.data);
      res.json({ profile });
    } catch (error) {
      handleDbError(res, error, 'Failed to update profile.');
    }
  });

  app.put('/api/settings', requireAuth, async (req: AuthRequest, res) => {
    const parsed = settingsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid accessibility settings.' });
      return;
    }
    try {
      const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '');
      const settings = await upsertAccessibilitySettings(user.id, parsed.data);
      res.json({ settings });
    } catch (error) {
      handleDbError(res, error, 'Failed to save accessibility settings.');
    }
  });

  app.post('/api/notes', requireAuth, async (req: AuthRequest, res) => {
    const parsed = noteCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid note payload.' });
      return;
    }
    try {
      const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '');
      const note = await createNoteForUser(user.id, parsed.data);
      res.status(201).json({ note });
    } catch (error) {
      handleDbError(res, error, 'Failed to save note.');
    }
  });

  app.delete('/api/notes/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      res.status(400).json({ error: 'Invalid note ID.' });
      return;
    }
    try {
      const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '');
      const deleted = await deleteNoteForUser(user.id, id);
      if (!deleted) {
        res.status(404).json({ error: 'Note not found.' });
        return;
      }
      res.json({ deletedId: deleted.id });
    } catch (error) {
      handleDbError(res, error, 'Failed to delete note.');
    }
  });

  app.post('/api/documents', requireAuth, async (req: AuthRequest, res) => {
    const parsed = documentCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid document payload.' });
      return;
    }
    try {
      const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '');
      const docRecord = await createDocumentForUser(user.id, parsed.data);
      res.status(201).json({ document: docRecord });
    } catch (error) {
      handleDbError(res, error, 'Failed to save document.');
    }
  });

  app.delete('/api/documents/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      res.status(400).json({ error: 'Invalid document ID.' });
      return;
    }
    try {
      const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '');
      const deleted = await deleteDocumentForUser(user.id, id);
      if (!deleted) {
        res.status(404).json({ error: 'Document not found.' });
        return;
      }
      res.json({ deletedId: deleted.id });
    } catch (error) {
      handleDbError(res, error, 'Failed to delete document.');
    }
  });

  app.post('/api/quizzes', requireAuth, async (req: AuthRequest, res) => {
    const parsed = quizAttemptCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid quiz attempt payload.' });
      return;
    }
    try {
      const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '');
      const attempt = await createQuizAttemptForUser(user.id, parsed.data);
      res.status(201).json({ quizAttempt: attempt });
    } catch (error) {
      handleDbError(res, error, 'Failed to record quiz attempt.');
    }
  });

  app.post('/api/sessions', requireAuth, async (req: AuthRequest, res) => {
    const parsed = sessionCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid study session payload.' });
      return;
    }
    try {
      const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '');
      const session = await createStudySessionForUser(user.id, parsed.data);
      res.status(201).json({ studySession: session });
    } catch (error) {
      handleDbError(res, error, 'Failed to save study session.');
    }
  });

  // Catch-all for unknown /api routes
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Mount Vite middleware in dev, or serve static dist in production
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LERNOVA server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start LERNOVA server:', err);
  process.exit(1);
});
