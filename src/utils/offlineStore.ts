import { get, set } from 'idb-keyval';
import type {
  AccessibilitySettings,
  QuizAttempt,
  SavedNote,
  StudyDocument,
  StudySession,
} from '../types';

const KEYS = {
  notes: 'lernova:notes:v1',
  documents: 'lernova:documents:v1',
  quizzes: 'lernova:quizzes:v1',
  sessions: 'lernova:sessions:v1',
  settings: 'lernova:settings:v1',
  syncQueue: 'lernova:syncQueue:v1',
} as const;

export interface PendingSyncItem {
  id: string;
  endpoint: string;
  method: 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  createdAt: string;
}

export async function loadOfflineNotes(): Promise<SavedNote[] | null> {
  try {
    return (await get<SavedNote[]>(KEYS.notes)) ?? null;
  } catch {
    return null;
  }
}

export async function saveOfflineNotes(notes: SavedNote[]): Promise<void> {
  try {
    await set(KEYS.notes, notes);
  } catch {
    // Ignore storage quota issues safely
  }
}

export async function loadOfflineDocuments(): Promise<StudyDocument[] | null> {
  try {
    return (await get<StudyDocument[]>(KEYS.documents)) ?? null;
  } catch {
    return null;
  }
}

export async function saveOfflineDocuments(docs: StudyDocument[]): Promise<void> {
  try {
    await set(KEYS.documents, docs);
  } catch {
    // Ignore storage quota issues safely
  }
}

export async function loadOfflineQuizAttempts(): Promise<QuizAttempt[] | null> {
  try {
    return (await get<QuizAttempt[]>(KEYS.quizzes)) ?? null;
  } catch {
    return null;
  }
}

export async function saveOfflineQuizAttempts(attempts: QuizAttempt[]): Promise<void> {
  try {
    await set(KEYS.quizzes, attempts);
  } catch {
    // Ignore storage quota issues safely
  }
}

export async function loadOfflineStudySessions(): Promise<StudySession[] | null> {
  try {
    return (await get<StudySession[]>(KEYS.sessions)) ?? null;
  } catch {
    return null;
  }
}

export async function saveOfflineStudySessions(sessions: StudySession[]): Promise<void> {
  try {
    await set(KEYS.sessions, sessions);
  } catch {
    // Ignore storage quota issues safely
  }
}

export async function loadOfflineSettings(): Promise<AccessibilitySettings | null> {
  try {
    return (await get<AccessibilitySettings>(KEYS.settings)) ?? null;
  } catch {
    return null;
  }
}

export async function saveOfflineSettings(settings: AccessibilitySettings): Promise<void> {
  try {
    await set(KEYS.settings, settings);
  } catch {
    // Ignore storage quota issues safely
  }
}

export async function enqueueSyncItem(item: Omit<PendingSyncItem, 'id' | 'createdAt'>): Promise<void> {
  try {
    const existing = (await get<PendingSyncItem[]>(KEYS.syncQueue)) ?? [];
    existing.push({
      ...item,
      id: `sync-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
    });
    await set(KEYS.syncQueue, existing.slice(-50));
  } catch {
    // Ignore safely
  }
}

export async function flushSyncQueue(
  fetcher: (endpoint: string, init: RequestInit) => Promise<Response>,
): Promise<number> {
  try {
    const existing = (await get<PendingSyncItem[]>(KEYS.syncQueue)) ?? [];
    if (existing.length === 0) return 0;

    const remaining: PendingSyncItem[] = [];
    let synced = 0;

    for (const item of existing) {
      try {
        const res = await fetcher(item.endpoint, {
          method: item.method,
          body: item.body !== undefined ? JSON.stringify(item.body) : undefined,
        });
        if (res.ok) {
          synced += 1;
        } else if (res.status >= 500) {
          remaining.push(item);
        }
      } catch {
        remaining.push(item);
      }
    }

    await set(KEYS.syncQueue, remaining);
    return synced;
  } catch {
    return 0;
  }
}

export async function getPendingSyncCount(): Promise<number> {
  try {
    const existing = (await get<PendingSyncItem[]>(KEYS.syncQueue)) ?? [];
    return existing.length;
  } catch {
    return 0;
  }
}
