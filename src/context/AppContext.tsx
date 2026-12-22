import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, authFetch, logOut, signInWithGoogle } from '../lib/firebase';
import { aiApi } from '../lib/api';
import {
  DEFAULT_ACCESSIBILITY,
  SEED_DOCUMENTS,
  SEED_NOTES,
  SEED_QUIZ_ATTEMPTS,
  SEED_STUDY_SESSIONS,
} from '../data/seedData';
import type {
  AccessibilitySettings,
  PageId,
  QuizAttempt,
  SavedNote,
  StudyDocument,
  StudySession,
  UserProfile,
} from '../types';
import {
  enqueueSyncItem,
  flushSyncQueue,
  getPendingSyncCount,
  loadOfflineDocuments,
  loadOfflineNotes,
  loadOfflineQuizAttempts,
  loadOfflineSettings,
  loadOfflineStudySessions,
  saveOfflineDocuments,
  saveOfflineNotes,
  saveOfflineQuizAttempts,
  saveOfflineSettings,
  saveOfflineStudySessions,
} from '../utils/offlineStore';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface ToastMessage {
  id: string;
  text: string;
  tone: 'info' | 'success' | 'error';
}

interface AppContextValue {
  activePage: PageId;
  navigate: (page: PageId) => void;
  user: User | null;
  profile: UserProfile;
  authLoading: boolean;
  isGuestMode: boolean;
  enterGuestMode: () => void;
  handleGoogleSignIn: () => Promise<void>;
  handleSignOut: () => Promise<void>;
  updateProfile: (patch: Partial<Pick<UserProfile, 'displayName' | 'preferredLanguage' | 'dailyGoalMinutes'>>) => Promise<void>;

  settings: AccessibilitySettings;
  updateSettings: (patch: Partial<AccessibilitySettings>) => void;
  toggleTheme: () => void;
  resetSettings: () => void;

  notes: SavedNote[];
  addNote: (note: Omit<SavedNote, 'id' | 'createdAt'>) => Promise<void>;
  removeNote: (id: string) => Promise<void>;

  documents: StudyDocument[];
  addDocument: (doc: Omit<StudyDocument, 'id' | 'createdAt'>) => Promise<StudyDocument>;
  removeDocument: (id: string) => Promise<void>;

  quizAttempts: QuizAttempt[];
  recordQuizAttempt: (attempt: Omit<QuizAttempt, 'id' | 'completedAt'> & { questions?: unknown[]; answers?: Record<string, number> }) => Promise<void>;

  studySessions: StudySession[];
  logStudySession: (session: Omit<StudySession, 'id' | 'createdAt'>) => Promise<void>;

  ttsDraft: { title: string; text: string };
  openInTTS: (title: string, text: string) => void;

  focusMode: boolean;
  setFocusMode: (value: boolean) => void;
  focusText: string;
  setFocusText: (text: string) => void;

  isOnline: boolean;
  pendingSyncCount: number;
  aiConfigured: boolean | null;
  toasts: ToastMessage[];
  notify: (text: string, tone?: 'info' | 'success' | 'error') => void;
  dismissToast: (id: string) => void;
}

const DEFAULT_PROFILE: UserProfile = {
  uid: 'guest',
  email: '',
  displayName: 'Guest Learner',
  preferredLanguage: 'English',
  dailyGoalMinutes: 45,
};

const READER_BG_MAP: Record<AccessibilitySettings['readerBg'], { light: string; fgLight: string; dark: string; fgDark: string }> = {
  default: { light: '#FFFFFF', fgLight: '#0F172A', dark: '#121826', fgDark: '#F1F5F9' },
  warm: { light: '#FBF5E6', fgLight: '#292014', dark: '#1D1912', fgDark: '#F5EFE2' },
  mint: { light: '#EFF8F3', fgLight: '#132A1E', dark: '#102019', fgDark: '#E6F5EC' },
  sky: { light: '#EFF5FC', fgLight: '#112238', dark: '#101B2B', fgDark: '#E7F0FA' },
  dark: { light: '#111827', fgLight: '#F3F4F6', dark: '#0B0F1A', fgDark: '#F8FAFC' },
};

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isOnline = useOnlineStatus();
  const [activePage, setActivePage] = useState<PageId>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return 'dashboard';
    return 'landing';
  });

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isGuestMode, setIsGuestMode] = useState(true);
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [settings, setSettings] = useState<AccessibilitySettings>(DEFAULT_ACCESSIBILITY);
  const [notes, setNotes] = useState<SavedNote[]>(SEED_NOTES);
  const [documents, setDocuments] = useState<StudyDocument[]>(SEED_DOCUMENTS);
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>(SEED_QUIZ_ATTEMPTS);
  const [studySessions, setStudySessions] = useState<StudySession[]>(SEED_STUDY_SESSIONS);
  const [ttsDraft, setTtsDraft] = useState({
    title: 'Photosynthesis in Plain Words',
    text: SEED_NOTES[0].content,
  });
  const [focusMode, setFocusMode] = useState(false);
  const [focusText, setFocusText] = useState(SEED_NOTES[0].content);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((text: string, tone: 'info' | 'success' | 'error' = 'info') => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Load offline IndexedDB state immediately on mount
  useEffect(() => {
    let active = true;
    (async () => {
      const [offNotes, offDocs, offQuizzes, offSessions, offSettings, qCount] = await Promise.all([
        loadOfflineNotes(),
        loadOfflineDocuments(),
        loadOfflineQuizAttempts(),
        loadOfflineStudySessions(),
        loadOfflineSettings(),
        getPendingSyncCount(),
      ]);
      if (!active) return;
      if (offSettings) setSettings(offSettings);
      if (offNotes && offNotes.length > 0) setNotes(offNotes);
      if (offDocs && offDocs.length > 0) setDocuments(offDocs);
      if (offQuizzes && offQuizzes.length > 0) setQuizAttempts(offQuizzes);
      if (offSessions && offSessions.length > 0) setStudySessions(offSessions);
      setPendingSyncCount(qCount);
    })();

    aiApi.health().then((h) => {
      if (active) setAiConfigured(h.aiConfigured);
    }).catch(() => {
      if (active) setAiConfigured(false);
    });

    return () => {
      active = false;
    };
  }, []);

  // Apply global theme + accessibility reader CSS custom properties
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.setAttribute('data-font-mode', settings.fontMode);
    root.setAttribute('data-contrast', settings.highContrast ? 'high' : 'normal');

    const fontMap = {
      standard: '"DM Sans", system-ui, sans-serif',
      dyslexia: '"Lexend", "Atkinson Hyperlegible", system-ui, sans-serif',
      hyperlegible: '"Atkinson Hyperlegible", "DM Sans", system-ui, sans-serif',
    };
    const palette = READER_BG_MAP[settings.readerBg] ?? READER_BG_MAP.default;

    root.style.setProperty('--lernova-reader-font', fontMap[settings.fontMode]);
    root.style.setProperty('--lernova-reader-size', `${settings.fontSize}px`);
    root.style.setProperty('--lernova-reader-line', String(settings.lineSpacing));
    root.style.setProperty('--lernova-reader-spacing', `${settings.letterSpacing}em`);
    root.style.setProperty(
      '--lernova-reader-bg',
      settings.theme === 'dark' ? palette.dark : palette.light,
    );
    root.style.setProperty(
      '--lernova-reader-fg',
      settings.theme === 'dark' ? palette.fgDark : palette.fgLight,
    );
  }, [settings]);

  // Subscribe to Firebase Auth & hydrate Cloud SQL profile when signed in
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      setAuthLoading(false);
      if (fbUser) {
        setIsGuestMode(false);
        setProfile({
          uid: fbUser.uid,
          email: fbUser.email ?? '',
          displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Learner',
          preferredLanguage: 'English',
          dailyGoalMinutes: 45,
          photoURL: fbUser.photoURL ?? undefined,
        });

        if (navigator.onLine) {
          try {
            const synced = await flushSyncQueue(authFetch);
            if (synced > 0) {
              notify(`Synced ${synced} offline change${synced === 1 ? '' : 's'} to your account.`, 'success');
              setPendingSyncCount(await getPendingSyncCount());
            }
            const res = await authFetch('/api/bootstrap');
            if (res.ok) {
              const data = await res.json();
              if (data.profile) {
                setProfile((prev) => ({
                  ...prev,
                  displayName: data.profile.displayName || prev.displayName,
                  preferredLanguage: data.profile.preferredLanguage || prev.preferredLanguage,
                  dailyGoalMinutes: data.profile.dailyGoalMinutes || prev.dailyGoalMinutes,
                }));
              }
              if (data.settings) {
                setSettings((prev) => ({ ...prev, ...data.settings }));
                void saveOfflineSettings({ ...DEFAULT_ACCESSIBILITY, ...data.settings });
              }
              if (Array.isArray(data.notes) && data.notes.length > 0) {
                const mappedNotes: SavedNote[] = data.notes.map((n: Record<string, unknown>) => ({
                  id: String(n.id),
                  title: String(n.title),
                  content: String(n.content),
                  language: String(n.language),
                  level: String(n.level),
                  category: String(n.category),
                  sourceType: (n.sourceType as SavedNote['sourceType']) || 'manual',
                  createdAt: String(n.createdAt),
                  offlineSaved: true,
                }));
                setNotes(mappedNotes);
                void saveOfflineNotes(mappedNotes);
              }
              if (Array.isArray(data.documents) && data.documents.length > 0) {
                const mappedDocs: StudyDocument[] = data.documents.map((d: Record<string, unknown>) => ({
                  id: String(d.id),
                  title: String(d.title),
                  fileName: String(d.fileName),
                  mimeType: String(d.mimeType),
                  pageCount: Number(d.pageCount) || 1,
                  extractedText: String(d.extractedText),
                  summary: String(d.summary || ''),
                  keyTopics: Array.isArray(d.keyTopics) ? (d.keyTopics as string[]) : [],
                  createdAt: String(d.createdAt),
                  offlineSaved: true,
                }));
                setDocuments(mappedDocs);
                void saveOfflineDocuments(mappedDocs);
              }
              if (Array.isArray(data.quizAttempts) && data.quizAttempts.length > 0) {
                const mappedAttempts: QuizAttempt[] = data.quizAttempts.map((q: Record<string, unknown>) => ({
                  id: String(q.id),
                  topic: String(q.topic),
                  difficulty: (q.difficulty as QuizAttempt['difficulty']) || 'medium',
                  language: String(q.language),
                  score: Number(q.score),
                  totalQuestions: Number(q.totalQuestions),
                  percentage: Number(q.percentage),
                  completedAt: String(q.completedAt),
                }));
                setQuizAttempts(mappedAttempts);
                void saveOfflineQuizAttempts(mappedAttempts);
              }
              if (Array.isArray(data.studySessions) && data.studySessions.length > 0) {
                const mappedSessions: StudySession[] = data.studySessions.map((s: Record<string, unknown>) => ({
                  id: String(s.id),
                  mode: (s.mode as StudySession['mode']) || 'focus',
                  topic: String(s.topic),
                  durationMinutes: Number(s.durationMinutes),
                  createdAt: String(s.createdAt),
                }));
                setStudySessions(mappedSessions);
                void saveOfflineStudySessions(mappedSessions);
              }
            }
          } catch {
            // Fall back silently to IndexedDB cache if DB is unreachable
          }
        }
      } else {
        setProfile(DEFAULT_PROFILE);
      }
    });
    return () => unsub();
  }, [notify]);

  // Flush queued mutations when connection returns
  useEffect(() => {
    if (isOnline && user) {
      flushSyncQueue(authFetch).then(async (count) => {
        if (count > 0) {
          notify(`Connection restored — synced ${count} saved item${count === 1 ? '' : 's'}.`, 'success');
        }
        setPendingSyncCount(await getPendingSyncCount());
      });
    }
  }, [isOnline, user, notify]);

  const navigate = useCallback((page: PageId) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const enterGuestMode = useCallback(() => {
    setIsGuestMode(true);
    navigate('dashboard');
  }, [navigate]);

  const handleGoogleSignIn = useCallback(async () => {
    try {
      await signInWithGoogle();
      notify('Signed in with Google. Your progress syncs across devices.', 'success');
      navigate('dashboard');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in was cancelled or blocked.';
      notify(msg, 'error');
      throw err;
    }
  }, [navigate, notify]);

  const handleSignOut = useCallback(async () => {
    await logOut();
    setIsGuestMode(true);
    setProfile(DEFAULT_PROFILE);
    notify('Signed out. You can continue learning locally offline.', 'info');
    navigate('landing');
  }, [navigate, notify]);

  const updateSettings = useCallback(
    (patch: Partial<AccessibilitySettings>) => {
      setSettings((prev) => {
        const next = { ...prev, ...patch };
        void saveOfflineSettings(next);
        if (user) {
          if (navigator.onLine) {
            authFetch('/api/settings', {
              method: 'PUT',
              body: JSON.stringify(next),
            }).catch(() => {
              void enqueueSyncItem({ endpoint: '/api/settings', method: 'PUT', body: next });
            });
          } else {
            void enqueueSyncItem({ endpoint: '/api/settings', method: 'PUT', body: next });
            void getPendingSyncCount().then(setPendingSyncCount);
          }
        }
        return next;
      });
    },
    [user],
  );

  const toggleTheme = useCallback(() => {
    updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' });
  }, [settings.theme, updateSettings]);

  const resetSettings = useCallback(() => {
    updateSettings(DEFAULT_ACCESSIBILITY);
    notify('Accessibility settings reset to defaults.', 'info');
  }, [updateSettings, notify]);

  const updateProfile = useCallback(
    async (patch: Partial<Pick<UserProfile, 'displayName' | 'preferredLanguage' | 'dailyGoalMinutes'>>) => {
      setProfile((prev) => ({ ...prev, ...patch }));
      if (user) {
        if (navigator.onLine) {
          const res = await authFetch('/api/profile', { method: 'PATCH', body: JSON.stringify(patch) });
          if (!res.ok) {
            notify('Could not sync profile changes to the cloud.', 'error');
            return;
          }
        } else {
          await enqueueSyncItem({ endpoint: '/api/profile', method: 'PATCH', body: patch });
          setPendingSyncCount(await getPendingSyncCount());
        }
      }
      notify('Profile preferences saved.', 'success');
    },
    [user, notify],
  );

  const addNote = useCallback(
    async (payload: Omit<SavedNote, 'id' | 'createdAt'>) => {
      const localNote: SavedNote = {
        ...payload,
        id: `local-${Date.now()}`,
        createdAt: new Date().toISOString(),
        offlineSaved: true,
      };
      setNotes((prev) => {
        const next = [localNote, ...prev];
        void saveOfflineNotes(next);
        return next;
      });

      if (user) {
        if (navigator.onLine) {
          try {
            const res = await authFetch('/api/notes', { method: 'POST', body: JSON.stringify(payload) });
            if (res.ok) {
              const data = await res.json();
              if (data.note?.id) {
                setNotes((prev) => {
                  const updated = prev.map((n) => (n.id === localNote.id ? { ...n, id: String(data.note.id) } : n));
                  void saveOfflineNotes(updated);
                  return updated;
                });
              }
            }
          } catch {
            await enqueueSyncItem({ endpoint: '/api/notes', method: 'POST', body: payload });
            setPendingSyncCount(await getPendingSyncCount());
          }
        } else {
          await enqueueSyncItem({ endpoint: '/api/notes', method: 'POST', body: payload });
          setPendingSyncCount(await getPendingSyncCount());
        }
      }
      notify('Saved note for offline reading.', 'success');
    },
    [user, notify],
  );

  const removeNote = useCallback(
    async (id: string) => {
      setNotes((prev) => {
        const next = prev.filter((n) => n.id !== id);
        void saveOfflineNotes(next);
        return next;
      });
      if (user && /^\d+$/.test(id) && navigator.onLine) {
        await authFetch(`/api/notes/${id}`, { method: 'DELETE' }).catch(() => undefined);
      }
      notify('Note removed.', 'info');
    },
    [user, notify],
  );

  const addDocument = useCallback(
    async (payload: Omit<StudyDocument, 'id' | 'createdAt'>) => {
      const localDoc: StudyDocument = {
        ...payload,
        id: `doc-${Date.now()}`,
        createdAt: new Date().toISOString(),
        offlineSaved: true,
      };
      setDocuments((prev) => {
        const next = [localDoc, ...prev];
        void saveOfflineDocuments(next);
        return next;
      });

      if (user) {
        if (navigator.onLine) {
          try {
            const res = await authFetch('/api/documents', {
              method: 'POST',
              body: JSON.stringify(payload),
            });
            if (res.ok) {
              const data = await res.json();
              if (data.document?.id) {
                const persisted = { ...localDoc, id: String(data.document.id) };
                setDocuments((prev) => {
                  const updated = prev.map((d) => (d.id === localDoc.id ? persisted : d));
                  void saveOfflineDocuments(updated);
                  return updated;
                });
                return persisted;
              }
            }
          } catch {
            await enqueueSyncItem({ endpoint: '/api/documents', method: 'POST', body: payload });
            setPendingSyncCount(await getPendingSyncCount());
          }
        } else {
          await enqueueSyncItem({ endpoint: '/api/documents', method: 'POST', body: payload });
          setPendingSyncCount(await getPendingSyncCount());
        }
      }
      return localDoc;
    },
    [user],
  );

  const removeDocument = useCallback(
    async (id: string) => {
      setDocuments((prev) => {
        const next = prev.filter((d) => d.id !== id);
        void saveOfflineDocuments(next);
        return next;
      });
      if (user && /^\d+$/.test(id) && navigator.onLine) {
        await authFetch(`/api/documents/${id}`, { method: 'DELETE' }).catch(() => undefined);
      }
      notify('Document removed from library.', 'info');
    },
    [user, notify],
  );

  const recordQuizAttempt = useCallback(
    async (
      attempt: Omit<QuizAttempt, 'id' | 'completedAt'> & {
        questions?: unknown[];
        answers?: Record<string, number>;
      },
    ) => {
      const entry: QuizAttempt = {
        id: `quiz-${Date.now()}`,
        topic: attempt.topic,
        difficulty: attempt.difficulty,
        language: attempt.language,
        score: attempt.score,
        totalQuestions: attempt.totalQuestions,
        percentage: attempt.percentage,
        completedAt: new Date().toISOString(),
        topicBreakdown: attempt.topicBreakdown,
      };
      setQuizAttempts((prev) => {
        const next = [entry, ...prev];
        void saveOfflineQuizAttempts(next);
        return next;
      });

      if (user) {
        const body = {
          topic: attempt.topic,
          difficulty: attempt.difficulty,
          language: attempt.language,
          score: attempt.score,
          totalQuestions: attempt.totalQuestions,
          percentage: attempt.percentage,
          questions: attempt.questions ?? [],
          answers: attempt.answers ?? {},
        };
        if (navigator.onLine) {
          await authFetch('/api/quizzes', { method: 'POST', body: JSON.stringify(body) }).catch(() =>
            enqueueSyncItem({ endpoint: '/api/quizzes', method: 'POST', body }),
          );
        } else {
          await enqueueSyncItem({ endpoint: '/api/quizzes', method: 'POST', body });
          setPendingSyncCount(await getPendingSyncCount());
        }
      }
    },
    [user],
  );

  const logStudySession = useCallback(
    async (session: Omit<StudySession, 'id' | 'createdAt'>) => {
      const entry: StudySession = {
        ...session,
        id: `sess-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setStudySessions((prev) => {
        const next = [entry, ...prev];
        void saveOfflineStudySessions(next);
        return next;
      });

      if (user) {
        if (navigator.onLine) {
          await authFetch('/api/sessions', { method: 'POST', body: JSON.stringify(session) }).catch(() =>
            enqueueSyncItem({ endpoint: '/api/sessions', method: 'POST', body: session }),
          );
        } else {
          await enqueueSyncItem({ endpoint: '/api/sessions', method: 'POST', body: session });
          setPendingSyncCount(await getPendingSyncCount());
        }
      }
    },
    [user],
  );

  const openInTTS = useCallback(
    (title: string, text: string) => {
      setTtsDraft({ title, text });
      setFocusText(text);
      navigate('tts');
    },
    [navigate],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      activePage,
      navigate,
      user,
      profile,
      authLoading,
      isGuestMode,
      enterGuestMode,
      handleGoogleSignIn,
      handleSignOut,
      updateProfile,
      settings,
      updateSettings,
      toggleTheme,
      resetSettings,
      notes,
      addNote,
      removeNote,
      documents,
      addDocument,
      removeDocument,
      quizAttempts,
      recordQuizAttempt,
      studySessions,
      logStudySession,
      ttsDraft,
      openInTTS,
      focusMode,
      setFocusMode,
      focusText,
      setFocusText,
      isOnline,
      pendingSyncCount,
      aiConfigured,
      toasts,
      notify,
      dismissToast,
    }),
    [
      activePage,
      navigate,
      user,
      profile,
      authLoading,
      isGuestMode,
      enterGuestMode,
      handleGoogleSignIn,
      handleSignOut,
      updateProfile,
      settings,
      updateSettings,
      toggleTheme,
      resetSettings,
      notes,
      addNote,
      removeNote,
      documents,
      addDocument,
      removeDocument,
      quizAttempts,
      recordQuizAttempt,
      studySessions,
      logStudySession,
      ttsDraft,
      openInTTS,
      focusMode,
      focusText,
      isOnline,
      pendingSyncCount,
      aiConfigured,
      toasts,
      notify,
      dismissToast,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
