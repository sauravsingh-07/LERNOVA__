import React, { useMemo, useRef, useState } from 'react';
import {
  FileText,
  Headphones,
  Loader2,
  Send,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { aiApi } from '../lib/api';
import { extractDocumentText } from '../utils/pdfParser';
import { LANGUAGE_OPTIONS } from '../data/seedData';
import type { ChatMessage, DocumentAnalysisResult } from '../types';

export const PDFReaderPage: React.FC = () => {
  const { documents, addDocument, removeDocument, openInTTS, profile, isOnline, notify, logStudySession } = useApp();
  const [selectedId, setSelectedId] = useState<string>(documents[0]?.id ?? '');
  const [language, setLanguage] = useState(profile.preferredLanguage || 'English');
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState('');
  const [analysis, setAnalysis] = useState<DocumentAnalysisResult | null>(null);
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [activePageNum, setActivePageNum] = useState(1);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedDoc = documents.find((d) => d.id === selectedId) ?? documents[0] ?? null;

  const pages = useMemo(() => {
    if (!selectedDoc) return [];
    const chunks = selectedDoc.extractedText.split(/(?=\[Page \d+\])/g).map((c) => c.trim()).filter(Boolean);
    return chunks.length > 0 ? chunks : [selectedDoc.extractedText];
  }, [selectedDoc]);

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const parsed = await extractDocumentText(file);
      const saved = await addDocument({
        title: file.name.replace(/\.(pdf|txt|md)$/i, ''),
        fileName: file.name,
        mimeType: parsed.mimeType,
        pageCount: parsed.pageCount,
        extractedText: parsed.extractedText,
        summary: '',
        keyTopics: [],
      });
      setSelectedId(saved.id);
      setActivePageNum(1);
      setAnalysis(null);
      setMessages([]);
      notify(`Loaded "${saved.title}" (${parsed.pageCount} page${parsed.pageCount === 1 ? '' : 's'}).`, 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to parse this document.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAnalyze = async () => {
    if (!selectedDoc) return;
    if (!isOnline) {
      setError('Internet connection required for AI document analysis.');
      return;
    }
    setAnalyzing(true);
    setError('');
    try {
      const res = await aiApi.analyzeDocument({
        title: selectedDoc.title,
        text: selectedDoc.extractedText,
        pageCount: selectedDoc.pageCount,
        language,
      });
      setAnalysis(res);
      void logStudySession({ mode: 'reading', topic: selectedDoc.title, durationMinutes: 10 });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not analyze document.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleAsk = async (presetQuestion?: string) => {
    const q = (presetQuestion ?? question).trim();
    if (!selectedDoc || q.length < 3) return;
    if (!isOnline) {
      setError('Internet connection required to ask questions.');
      return;
    }

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: q,
      timestamp: new Date().toISOString(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setQuestion('');
    setAsking(true);
    setError('');

    try {
      const res = await aiApi.askDocument({
        documentTitle: selectedDoc.title,
        documentText: selectedDoc.extractedText,
        question: q,
        language,
        history: nextHistory.map((m) => ({ role: m.role, content: m.content })),
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: res.answer,
          timestamp: new Date().toISOString(),
          meta: {
            sourceType: res.sourceType,
            pageReferences: res.pageReferences,
            documentExcerptNote: res.documentExcerptNote,
            followUpQuestions: res.followUpQuestions,
          },
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to answer document question.');
    } finally {
      setAsking(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#A66AFF]">
            PDF.js text extraction · Offline reading · Grounded AI citations
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#F3EEFC]">
            PDF Upload &amp; Ask Your PDF
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Response language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="ln-input rounded-xl px-3 py-2 text-xs font-medium"
          >
            {LANGUAGE_OPTIONS.map((l) => (
              <option key={l.code} value={l.name} className="bg-[#12101F] text-[#F3EEFC]">
                {l.name}
              </option>
            ))}
          </select>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.txt,.md,application/pdf,text/plain"
            onChange={(e) => void handleUpload(e.target.files?.[0])}
            className="sr-only"
            id="pdf-upload-input"
          />
          <label
            htmlFor="pdf-upload-input"
            className="ln-btn-primary inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
            {uploading ? 'Extracting PDF…' : 'Upload PDF / Notes'}
          </label>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-[#E2A8F0]/35 bg-[#2E1436] p-3.5 text-xs text-[#DCCBFA]">
          {error}
        </div>
      )}

      {/* Library Bar */}
      <div className="flex flex-wrap items-center gap-2">
        {documents.map((doc) => (
          <div
            key={doc.id}
            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
              selectedDoc?.id === doc.id
                ? 'border-[#A66AFF]/60 bg-[#261A3D] text-[#F3EEFC]'
                : 'border-[#302642] bg-[#171326] text-[#AAA0BD] hover:border-[#A66AFF]/35 hover:text-[#F3EEFC]'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                setSelectedId(doc.id);
                setActivePageNum(1);
                setAnalysis(null);
                setMessages([]);
              }}
              className="flex max-w-[220px] items-center gap-1.5 truncate"
            >
              <FileText className="h-3.5 w-3.5 shrink-0 text-[#A66AFF]" aria-hidden="true" />
              <span className="truncate">{doc.title}</span>
            </button>
            <button
              type="button"
              onClick={() => void removeDocument(doc.id)}
              aria-label={`Remove document ${doc.title}`}
              className="text-[#AAA0BD] transition-colors hover:text-[#DCCBFA]"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      {!selectedDoc ? (
        <div className="ln-card rounded-2xl border-dashed p-12 text-center">
          <FileText className="mx-auto h-8 w-8 text-[#A66AFF]" aria-hidden="true" />
          <h3 className="mt-3 font-display text-base font-semibold text-[#F3EEFC]">
            Upload a study document to get started
          </h3>
          <p className="mt-1 text-sm text-[#AAA0BD]">
            Supports multi-page PDFs, .txt, and .md files. Extracted pages are cached locally for offline reading.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Document Reader */}
          <section className="ln-card flex flex-col rounded-2xl p-5 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#302642] pb-3">
              <div className="min-w-0">
                <h3 className="truncate font-display text-base font-semibold text-[#F3EEFC]">
                  {selectedDoc.title}
                </h3>
                <p className="text-xs text-[#AAA0BD]">
                  {selectedDoc.fileName} · Page {activePageNum} of {Math.max(pages.length, 1)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openInTTS(selectedDoc.title, pages[activePageNum - 1] ?? selectedDoc.extractedText)}
                  className="ln-btn-secondary inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium"
                >
                  <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                  Listen
                </button>
                <button
                  type="button"
                  onClick={() => void handleAnalyze()}
                  disabled={analyzing}
                  className="ln-btn-primary inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold disabled:opacity-60"
                >
                  {analyzing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                  Analyze
                </button>
              </div>
            </div>

            <div className="lernova-reader-surface mt-4 max-h-[380px] overflow-y-auto whitespace-pre-wrap rounded-xl border border-[#302642] p-4">
              {pages[activePageNum - 1] ?? selectedDoc.extractedText}
            </div>

            {pages.length > 1 && (
              <div className="mt-3 flex items-center justify-between">
                <button
                  type="button"
                  disabled={activePageNum <= 1}
                  onClick={() => setActivePageNum((p) => Math.max(1, p - 1))}
                  className="ln-btn-secondary rounded-xl px-3 py-1.5 text-xs font-medium disabled:opacity-40"
                >
                  Previous Page
                </button>
                <span className="font-mono text-xs text-[#DCCBFA] tabular-nums">
                  {activePageNum} / {pages.length}
                </span>
                <button
                  type="button"
                  disabled={activePageNum >= pages.length}
                  onClick={() => setActivePageNum((p) => Math.min(pages.length, p + 1))}
                  className="ln-btn-secondary rounded-xl px-3 py-1.5 text-xs font-medium disabled:opacity-40"
                >
                  Next Page
                </button>
              </div>
            )}

            {analysis && (
              <div className="mt-5 space-y-4 border-t border-[#302642] pt-4 text-sm">
                <div>
                  <h4 className="font-display text-sm font-semibold text-[#F3EEFC]">Document Overview</h4>
                  <p className="mt-1 text-[#AAA0BD]">{analysis.overview}</p>
                </div>
                <div>
                  <h4 className="font-display text-sm font-semibold text-[#F3EEFC]">Chapter Summaries</h4>
                  <ul className="mt-2 space-y-2">
                    {analysis.chapterSummaries.map((ch, idx) => (
                      <li key={idx} className="rounded-xl border border-[#302642] bg-[#12101F] p-3 text-xs">
                        <span className="font-semibold text-[#F3EEFC]">{ch.heading}</span>{' '}
                        <span className="text-[#A66AFF]">· {ch.pageReference}</span>
                        <p className="mt-1 leading-relaxed text-[#AAA0BD]">{ch.summary}</p>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-display text-sm font-semibold text-[#F3EEFC]">Difficult Concepts Explained</h4>
                  <ul className="mt-2 space-y-2">
                    {analysis.difficultParagraphs.map((item, idx) => (
                      <li key={idx} className="rounded-xl border border-[#A66AFF]/25 bg-[#261A3D]/70 p-3 text-xs">
                        <span className="font-semibold text-[#DCCBFA]">{item.originalConcept}</span>{' '}
                        <span className="text-[#A66AFF]">· {item.pageReference}</span>
                        <p className="mt-1 text-[#F3EEFC]/90">{item.plainExplanation}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </section>

          {/* Grounded Q&A Tutor */}
          <section className="ln-card-elevated flex flex-col rounded-2xl p-5 lg:col-span-6">
            <div className="border-b border-[#302642] pb-3">
              <h3 className="font-display text-base font-semibold text-[#F3EEFC]">
                Ask Your Document
              </h3>
              <p className="text-xs text-[#AAA0BD]">
                Answers clearly distinguish between facts found in the document and general knowledge.
              </p>
            </div>

            <div className="mt-4 max-h-[440px] flex-1 space-y-3 overflow-y-auto pr-1">
              {messages.length === 0 ? (
                <div className="space-y-3 py-6">
                  <p className="text-xs font-medium text-[#AAA0BD]">
                    Try asking a question about this document:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(
                      analysis?.suggestedQuestions ?? [
                        'What are the main ideas on Page 1?',
                        'Summarize how storage stabilizes renewable grids.',
                        'Explain the toughest concept in simple terms.',
                      ]
                    ).map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void handleAsk(prompt)}
                        className="rounded-xl border border-[#302642] bg-[#12101F] px-3 py-2 text-left text-xs text-[#DCCBFA] transition-colors hover:border-[#A66AFF]/50 hover:bg-[#261A3D]"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-xl p-3.5 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'ml-8 bg-gradient-to-r from-[#54227F] to-[#6935A5] text-[#F3EEFC]'
                        : 'mr-4 border border-[#302642] bg-[#12101F] text-[#F3EEFC]/90'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                    {msg.role === 'assistant' && msg.meta && (
                      <div className="mt-3 border-t border-[#302642] pt-2 text-xs text-[#AAA0BD]">
                        <p className="font-medium text-[#A66AFF]">
                          Source:{' '}
                          {msg.meta.sourceType === 'document'
                            ? 'Found in uploaded document'
                            : msg.meta.sourceType === 'mixed'
                            ? 'Document + general knowledge'
                            : 'General knowledge (not in document)'}
                          {msg.meta.pageReferences && msg.meta.pageReferences.length > 0
                            ? ` · ${msg.meta.pageReferences.join(', ')}`
                            : ''}
                        </p>
                        {msg.meta.documentExcerptNote && <p className="mt-1">{msg.meta.documentExcerptNote}</p>}
                        {msg.meta.followUpQuestions && msg.meta.followUpQuestions.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {msg.meta.followUpQuestions.map((fq) => (
                              <button
                                key={fq}
                                type="button"
                                onClick={() => void handleAsk(fq)}
                                className="rounded-lg border border-[#302642] bg-[#171326] px-2 py-1 text-left text-[11px] text-[#DCCBFA] transition-colors hover:border-[#A66AFF]/50"
                              >
                                {fq}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
              {asking && (
                <div className="flex items-center gap-2 text-xs text-[#DCCBFA]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#A66AFF]" />
                  Searching document and drafting answer…
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleAsk();
              }}
              className="mt-4 flex gap-2 border-t border-[#302642] pt-3"
            >
              <label htmlFor="pdf-question-input" className="sr-only">
                Ask a question about your uploaded document
              </label>
              <input
                id="pdf-question-input"
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask about a chapter, formula, or page…"
                className="ln-input flex-1 rounded-xl px-3 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={asking || question.trim().length < 3}
                aria-label="Send document question"
                className="ln-btn-primary inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
};
