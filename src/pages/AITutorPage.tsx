import React, { useState } from 'react';
import { Loader2, Send, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { aiApi } from '../lib/api';
import { LANGUAGE_OPTIONS } from '../data/seedData';
import type { ChatMessage, ComprehensionLevel } from '../types';

const STARTERS = [
  'Give me a hint on how to balance H2 + O2 → H2O.',
  'Explain recursion using a real-life example.',
  'Why do seasons change on Earth?',
  'Help me remember the difference between mitosis and meiosis.',
];

export const AITutorPage: React.FC = () => {
  const { profile, settings, isOnline, notify, logStudySession } = useApp();
  const [subject, setSubject] = useState('General Studies');
  const [level, setLevel] = useState<ComprehensionLevel>('Beginner');
  const [language, setLanguage] = useState(profile.preferredLanguage || 'English');
  const [hintsFirst, setHintsFirst] = useState(true);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const speakMessage = (text: string) => {
    if (!('speechSynthesis' in window)) {
      notify('Text-to-Speech is not supported in this browser.', 'error');
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = settings.ttsSpeed;
    window.speechSynthesis.speak(u);
  };

  const sendMessage = async (preset?: string) => {
    const content = (preset ?? input).trim();
    if (!content) return;
    if (!isOnline) {
      setError('Internet connection required to chat with AI Study Buddy.');
      return;
    }

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setSending(true);
    setError('');

    try {
      const res = await aiApi.tutorChat({
        message: content,
        language,
        level,
        hintsFirst,
        subject,
        history: messages.map((m) => ({ role: m.role, content: m.content })),
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: res.reply,
          timestamp: new Date().toISOString(),
        },
      ]);
      if (messages.length === 0) {
        void logStudySession({ mode: 'tutor', topic: subject, durationMinutes: 5 });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI Study Buddy.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-140px)] min-h-[560px] flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Session-aware tutoring · Hints-first pedagogy · Audio readback
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-slate-950 dark:text-white">
            AI Study Buddy
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Tutor subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
          >
            {['General Studies', 'Biology', 'Mathematics', 'Physics', 'Chemistry', 'Computer Science', 'History', 'Economics'].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select
            aria-label="Tutor comprehension level"
            value={level}
            onChange={(e) => setLevel(e.target.value as ComprehensionLevel)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
          <select
            aria-label="Tutor response language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
          >
            {LANGUAGE_OPTIONS.map((l) => (
              <option key={l.code} value={l.name}>{l.name}</option>
            ))}
          </select>
          <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
            <input
              type="checkbox"
              checked={hintsFirst}
              onChange={(e) => setHintsFirst(e.target.checked)}
              className="accent-indigo-600"
            />
            Hints first
          </label>
        </div>
      </div>

      <section className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#121826]">
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.length === 0 ? (
            <div className="mx-auto max-w-xl py-10 text-center">
              <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                What are we working through today?
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Ask any academic question. With “Hints first” enabled, I’ll guide you step by step before giving the full answer.
              </p>
              <div className="mt-6 grid gap-2 sm:grid-cols-2">
                {STARTERS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => void sendMessage(s)}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-left text-xs leading-relaxed text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-2xl rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-indigo-600 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'
                  }`}
                >
                  {msg.content}
                </div>
                {msg.role === 'assistant' && (
                  <button
                    type="button"
                    onClick={() => speakMessage(msg.content)}
                    className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500 hover:text-indigo-700 dark:hover:text-indigo-400"
                  >
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Read aloud
                  </button>
                )}
              </div>
            ))
          )}
          {sending && (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Thinking through the best explanation…
            </div>
          )}
          {error && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </p>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage();
          }}
          className="flex gap-2 border-t border-slate-200 p-4 dark:border-slate-800"
        >
          <label htmlFor="tutor-chat-input" className="sr-only">
            Message AI Study Buddy
          </label>
          <input
            id="tutor-chat-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question, paste a homework prompt, or ask for a hint…"
            className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            aria-label="Send message to AI tutor"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </section>
    </div>
  );
};
