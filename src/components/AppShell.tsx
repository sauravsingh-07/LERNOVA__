import React, { useState } from 'react';
import {
  BarChart3,
  FileText,
  Globe,
  Headphones,
  Home,
  Image as ImageIcon,
  Layers,
  ListChecks,
  LogIn,
  LogOut,
  Maximize2,
  Menu,
  MessageSquare,
  Moon,
  Settings,
  Sun,
  WifiOff,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { PageId } from '../types';
import { VoiceNavButton } from './VoiceNavButton';
import { PWAInstallButton } from './PWAInstallButton';

const NAV_GROUPS: Array<{
  label: string;
  items: Array<{ id: PageId; label: string; icon: React.FC<{ className?: string }> }>;
}> = [
  {
    label: 'Workspace',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: Home },
      { id: 'progress', label: 'Progress', icon: BarChart3 },
    ],
  },
  {
    label: 'Learning Tools',
    items: [
      { id: 'studio', label: 'AI Learning Studio', icon: Layers },
      { id: 'pdf', label: 'PDF Upload & Reader', icon: FileText },
      { id: 'tts', label: 'Text-to-Speech Reader', icon: Headphones },
      { id: 'multilingual', label: 'Multilingual Hub', icon: Globe },
      { id: 'tutor', label: 'AI Tutor Chat', icon: MessageSquare },
      { id: 'quiz', label: 'Smart Quiz Center', icon: ListChecks },
      { id: 'image', label: 'Image-to-Explanation', icon: ImageIcon },
    ],
  },
  {
    label: 'Preferences',
    items: [{ id: 'settings', label: 'Accessibility & Profile', icon: Settings }],
  },
];

const PAGE_TITLES: Record<PageId, string> = {
  landing: 'Home',
  auth: 'Account',
  dashboard: 'Student Dashboard',
  studio: 'AI Learning Studio',
  pdf: 'PDF Upload & Reader',
  tts: 'Text-to-Speech Reader',
  multilingual: 'Multilingual Learning Hub',
  tutor: 'AI Tutor Chat',
  quiz: 'Smart Quiz Center',
  image: 'Image-to-Explanation',
  progress: 'Learning Progress',
  settings: 'Profile & Accessibility Settings',
};

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activePage,
    navigate,
    user,
    profile,
    handleSignOut,
    settings,
    toggleTheme,
    setFocusMode,
    isOnline,
    pendingSyncCount,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (id: PageId) => {
    navigate(id);
    setMobileOpen(false);
  };

  const renderNav = () => (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <button
          type="button"
          onClick={() => handleSelect('landing')}
          className="font-display text-lg font-extrabold tracking-tight text-indigo-700 dark:text-indigo-400"
        >
          LERNOVA
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden dark:hover:bg-slate-800"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Workspace navigation" className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-3 text-xs font-medium text-slate-400 dark:text-slate-500">
              {group.label}
            </p>
            <ul className="mt-2 space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activePage === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(item.id)}
                      aria-current={active ? 'page' : undefined}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-200 p-4 dark:border-slate-800">
        {user ? (
          <div className="space-y-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                {profile.displayName}
              </p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
            </div>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => handleSelect('auth')}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors"
          >
            <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
            Sign In to Sync
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F8F9FC] text-slate-900 dark:bg-[#0B0F1A] dark:text-slate-100">
      <a href="#workspace-main" className="skip-to-main">
        Skip to main content
      </a>

      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block dark:border-slate-800 dark:bg-[#0E1422]">
        <div className="sticky top-0 h-screen">{renderNav()}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-64 border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0E1422]">
            {renderNav()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-6 dark:border-slate-800 dark:bg-[#0E1422]/95">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 lg:hidden dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-base font-semibold text-slate-950 dark:text-white">
                {PAGE_TITLES[activePage]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton compact />
            <VoiceNavButton />
            <button
              type="button"
              onClick={() => setFocusMode(true)}
              aria-label="Enter Focus Reading Mode"
              title="Focus Reading Mode"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Focus</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={settings.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors"
            >
              {settings.theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {!isOnline && (
          <div
            role="status"
            className="flex items-center justify-center gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs font-medium text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-200"
          >
            <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
            Offline mode — Saved notes, PDFs, TTS, and quizzes work locally. Live Gemini AI features need an internet connection.
            {pendingSyncCount > 0 ? ` (${pendingSyncCount} pending sync)` : ''}
          </div>
        )}

        <main id="workspace-main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
};
