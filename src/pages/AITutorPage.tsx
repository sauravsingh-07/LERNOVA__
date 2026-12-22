import React, { useState } from 'react';
import { Loader2, Send, Sparkles, Volume2 } from 'lucide-react';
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
          <p className="text-xs font-semibold uppercase tracking-wider text-[#A66AFF]">
            Session-aware tutoring · Hints-first pedagogy · Audio readback
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#F3EEFC]">
            AI Study Buddy
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Tutor subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="ln-input rounded-xl px-2.5 py-1.5 text-xs"
          >
            {['General Studies', 'Biology', 'Mathematics', 'Physics', 'Chemistry', 'Computer Science', 'History', 'Economics'].map((s) => (
              <option key={s} value={s} className="bg-[#12101F] text-[#F3EEFC]">{s}</option>
            ))}
          </select>
          <select
            aria-label="Tutor comprehension level"
            value={level}
            onChange={(e) => setLevel(e.target.value as ComprehensionLevel)}
            className="ln-input rounded-xl px-2.5 py-1.5 text-xs"
          >
            <option value="Beginner" className="bg-[#12101F] text-[#F3EEFC]">Beginner</option>
            <option value="Intermediate" className="bg-[#12101F] text-[#F3EEFC]">Intermediate</option>
            <option value="Advanced" className="bg-[#12101F] text-[#F3EEFC]">Advanced</option>
          </select>
          <select
            aria-label="Tutor response language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="ln-input rounded-xl px-2.5 py-1.5 text-xs"
          >
            {LANGUAGE_OPTIONS.map((l) => (
              <option key={l.code} value={l.name} className="bg-[#12101F] text-[#F3EEFC]">{l.name}</option>
            ))}
          </select>
          <label className="inline-flex items-center gap-1.5 rounded-xl border border-[#302642] bg-[#171326] px-3 py-1.5 text-xs font-medium text-[#DCCBFA]">
            <input
              type="checkbox"
              checked={hintsFirst}
              onChange={(e) => setHintsFirst(e.target.checked)}
              className="accent-[#A66AFF]"
            />
            Hints first
          </label>
        </div>
      </div>

      <section className="ln-card-elevated flex flex-1 flex-col overflow-hidden rounded-2xl">
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.length === 0 ? (
            <div className="mx-auto max-w-xl py-10 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#A66AFF] to-[#54227F] text-[#F3EEFC]">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold text-[#F3EEFC]">
                What are we working through today?
              </h3>
              <p className="mt-2 text-sm text-[#AAA0BD]">
                Ask any academic question. With “Hints first” enabled, I’ll guide you step by step before giving the full answer.
              </p>
              <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {STARTERS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => void sendMessage(s)}
                    className="rounded-xl border border-[#302642] bg-[#12101F] p-3.5 text-left text-xs leading-relaxed text-[#DCCBFA] transition-colors hover:border-[#A66AFF]/50 hover:bg-[#261A3D]"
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
                  className={`max-w-2xl whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-[#54227F] to-[#6935A5] text-[#F3EEFC]'
                      : 'border border-[#302642] bg-[#12101F] text-[#F3EEFC]/95'
                  }`}
                >
                  {msg.content}
                </div>
                {msg.role === 'assistant' && (
                  <button
                    type="button"
                    onClick={() => speakMessage(msg.content)}
                    className="mt-1.5 inline-flex items-center gap-1 text-xs text-[#A66AFF] transition-colors hover:text-[#DCCBFA]"
                  >
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Read aloud
                  </button>
                )}
              </div>
            ))
          )}
          {sending && (
            <div className="flex items-center gap-2 text-xs text-[#DCCBFA]">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#A66AFF]" />
              Thinking through the best explanation…
            </div>
          )}
          {error && (
            <p role="alert" className="rounded-xl border border-[#E2A8F0]/35 bg-[#2E1436] p-3 text-xs text-[#DCCBFA]">
              {error}
            </p>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage();
          }}
          className="flex gap-2 border-t border-[#302642] bg-[#100E1C]/80 p-4"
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
            className="ln-input flex-1 rounded-xl px-4 py-2.5 text-sm"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            aria-label="Send message to AI tutor"
            className="ln-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-50"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </section>
    </div>
  );
};
