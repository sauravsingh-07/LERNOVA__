import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  accessibilitySettings,
  documents,
  notes,
  quizAttempts,
  studySessions,
  users,
} from './schema.ts';

const dbError = (message: string, cause: unknown) => {
  console.error(message, cause);
  return new Error('Database operation failed. Please try again shortly.', { cause });
};

export async function getOrCreateUser(uid: string, email: string, displayName?: string) {
  try {
    const cleanName = (displayName || email.split('@')[0] || 'Learner').slice(0, 80);
    const result = await db
      .insert(users)
      .values({ uid, email, displayName: cleanName })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email, updatedAt: new Date() },
      })
      .returning();
    return result[0];
  } catch (error) {
    throw dbError('User upsert failed:', error);
  }
}

export async function updateUserProfile(
  uid: string,
  payload: { displayName?: string; preferredLanguage?: string; dailyGoalMinutes?: number },
) {
  try {
    const [updated] = await db
      .update(users)
      .set({
        ...(payload.displayName !== undefined ? { displayName: payload.displayName } : {}),
        ...(payload.preferredLanguage !== undefined ? { preferredLanguage: payload.preferredLanguage } : {}),
        ...(payload.dailyGoalMinutes !== undefined ? { dailyGoalMinutes: payload.dailyGoalMinutes } : {}),
        updatedAt: new Date(),
      })
      .where(eq(users.uid, uid))
      .returning();
    return updated;
  } catch (error) {
    throw dbError('Profile update failed:', error);
  }
}

export async function getAccessibilitySettingsForUid(uid: string) {
  try {
    const rows = await db
      .select({
        fontSize: accessibilitySettings.fontSize,
        fontMode: accessibilitySettings.fontMode,
        lineSpacing: accessibilitySettings.lineSpacing,
        letterSpacing: accessibilitySettings.letterSpacing,
        highContrast: accessibilitySettings.highContrast,
        readerBg: accessibilitySettings.readerBg,
        theme: accessibilitySettings.theme,
        ttsSpeed: accessibilitySettings.ttsSpeed,
        ttsVoice: accessibilitySettings.ttsVoice,
      })
      .from(accessibilitySettings)
      .innerJoin(users, eq(accessibilitySettings.userId, users.id))
      .where(eq(users.uid, uid))
      .limit(1);
    return rows[0] ?? null;
  } catch (error) {
    throw dbError('Get accessibility settings failed:', error);
  }
}

export async function upsertAccessibilitySettings(
  userId: number,
  payload: {
    fontSize: number;
    fontMode: string;
    lineSpacing: number;
    letterSpacing: number;
    highContrast: boolean;
    readerBg: string;
    theme: string;
    ttsSpeed: number;
    ttsVoice: string;
  },
) {
  try {
    const [saved] = await db
      .insert(accessibilitySettings)
      .values({ userId, ...payload })
      .onConflictDoUpdate({
        target: accessibilitySettings.userId,
        set: { ...payload, updatedAt: new Date() },
      })
      .returning();
    return saved;
  } catch (error) {
    throw dbError('Upsert accessibility settings failed:', error);
  }
}

export async function listDocumentsForUid(uid: string) {
  try {
    return await db
      .select({
        id: documents.id,
        title: documents.title,
        fileName: documents.fileName,
        mimeType: documents.mimeType,
        pageCount: documents.pageCount,
        extractedText: documents.extractedText,
        summary: documents.summary,
        keyTopics: documents.keyTopics,
        createdAt: documents.createdAt,
      })
      .from(documents)
      .innerJoin(users, eq(documents.userId, users.id))
      .where(eq(users.uid, uid))
      .orderBy(desc(documents.createdAt))
      .limit(50);
  } catch (error) {
    throw dbError('List documents failed:', error);
  }
}

export async function createDocumentForUser(
  userId: number,
  payload: {
    title: string;
    fileName: string;
    mimeType: string;
    pageCount: number;
    extractedText: string;
    summary?: string;
    keyTopics?: string[];
  },
) {
  try {
    const [created] = await db
      .insert(documents)
      .values({
        userId,
        title: payload.title,
        fileName: payload.fileName,
        mimeType: payload.mimeType,
        pageCount: payload.pageCount,
        extractedText: payload.extractedText,
        summary: payload.summary ?? '',
        keyTopics: payload.keyTopics ?? [],
      })
      .returning();
    return created;
  } catch (error) {
    throw dbError('Create document failed:', error);
  }
}

export async function deleteDocumentForUser(userId: number, docId: number) {
  try {
    const [deleted] = await db
      .delete(documents)
      .where(and(eq(documents.id, docId), eq(documents.userId, userId)))
      .returning({ id: documents.id });
    return deleted ?? null;
  } catch (error) {
    throw dbError('Delete document failed:', error);
  }
}

export async function listNotesForUid(uid: string) {
  try {
    return await db
      .select({
        id: notes.id,
        title: notes.title,
        content: notes.content,
        language: notes.language,
        level: notes.level,
        category: notes.category,
        sourceType: notes.sourceType,
        createdAt: notes.createdAt,
      })
      .from(notes)
      .innerJoin(users, eq(notes.userId, users.id))
      .where(eq(users.uid, uid))
      .orderBy(desc(notes.createdAt))
      .limit(100);
  } catch (error) {
    throw dbError('List notes failed:', error);
  }
}

export async function createNoteForUser(
  userId: number,
  payload: {
    title: string;
    content: string;
    language: string;
    level: string;
    category: string;
    sourceType: string;
  },
) {
  try {
    const [created] = await db.insert(notes).values({ userId, ...payload }).returning();
    return created;
  } catch (error) {
    throw dbError('Create note failed:', error);
  }
}

export async function deleteNoteForUser(userId: number, noteId: number) {
  try {
    const [deleted] = await db
      .delete(notes)
      .where(and(eq(notes.id, noteId), eq(notes.userId, userId)))
      .returning({ id: notes.id });
    return deleted ?? null;
  } catch (error) {
    throw dbError('Delete note failed:', error);
  }
}

export async function listQuizAttemptsForUid(uid: string) {
  try {
    return await db
      .select({
        id: quizAttempts.id,
        topic: quizAttempts.topic,
        difficulty: quizAttempts.difficulty,
        language: quizAttempts.language,
        score: quizAttempts.score,
        totalQuestions: quizAttempts.totalQuestions,
        percentage: quizAttempts.percentage,
        completedAt: quizAttempts.completedAt,
      })
      .from(quizAttempts)
      .innerJoin(users, eq(quizAttempts.userId, users.id))
      .where(eq(users.uid, uid))
      .orderBy(desc(quizAttempts.completedAt))
      .limit(50);
  } catch (error) {
    throw dbError('List quiz attempts failed:', error);
  }
}

export async function createQuizAttemptForUser(
  userId: number,
  payload: {
    topic: string;
    difficulty: string;
    language: string;
    score: number;
    totalQuestions: number;
    percentage: number;
    questions: Record<string, unknown>[];
    answers: Record<string, number>;
  },
) {
  try {
    const [created] = await db.insert(quizAttempts).values({ userId, ...payload }).returning();
    return created;
  } catch (error) {
    throw dbError('Create quiz attempt failed:', error);
  }
}

export async function listStudySessionsForUid(uid: string) {
  try {
    return await db
      .select({
        id: studySessions.id,
        mode: studySessions.mode,
        topic: studySessions.topic,
        durationMinutes: studySessions.durationMinutes,
        createdAt: studySessions.createdAt,
      })
      .from(studySessions)
      .innerJoin(users, eq(studySessions.userId, users.id))
      .where(eq(users.uid, uid))
      .orderBy(desc(studySessions.createdAt))
      .limit(100);
  } catch (error) {
    throw dbError('List study sessions failed:', error);
  }
}

export async function createStudySessionForUser(
  userId: number,
  payload: { mode: string; topic: string; durationMinutes: number },
) {
  try {
    const [created] = await db.insert(studySessions).values({ userId, ...payload }).returning();
    return created;
  } catch (error) {
    throw dbError('Create study session failed:', error);
  }
}
