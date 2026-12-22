import React, { useMemo, useState } from 'react';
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
  Search,
  Settings,
  User as UserIcon,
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
    label: 'Overview',
    items: [
      { id: 'dashboard', label: 'Overview', icon: Home },
      { id: 'progress', label: 'Learning Progress', icon: BarChart3 },
    ],
  },
  {
    label: 'AI Learning Suite',
    items: [
      { id: 'studio', label: 'AI Learning Studio', icon: Layers },
      { id: 'tutor', label: 'AI Tutor', icon: MessageSquare },
      { id: 'pdf', label: 'PDF Reader', icon: FileText },
      { id: 'tts', label: 'Text-to-Speech', icon: Headphones },
      { id: 'multilingual', label: 'Language Hub', icon: Globe },
      { id: 'quiz', label: 'Quiz Center', icon: ListChecks },
      { id: 'image', label: 'Image-to-Explanation', icon: ImageIcon },
    ],
  },
  {
    label: 'Account',
    items: [{ id: 'settings', label: 'Accessibility & Profile', icon: Settings }],
  },
];

const QUICK_SEARCH_ROUTES: Array<{ id: PageId; label: string; keywords: string }> = [
  { id: 'dashboard', label: 'Overview Dashboard', keywords: 'home calendar streak stats overview' },
  { id: 'studio', label: 'AI Learning Studio', keywords: 'simplify explain beginner intermediate advanced notes' },
  { id: 'tutor', label: 'AI Tutor Chat', keywords: 'buddy assistant chat help hints' },
  { id: 'pdf', label: 'PDF Upload & Reader', keywords: 'document ask pdf citations chapter' },
  { id: 'tts', label: 'Text-to-Speech Reader', keywords: 'audio listen voice speech highlight' },
  { id: 'multilingual', label: 'Language Hub', keywords: 'translate hindi telugu bengali tamil spanish french' },
  { id: 'quiz', label: 'Smart Quiz Center', keywords: 'test mcq score practice history' },
  { id: 'image', label: 'Image-to-Explanation', keywords: 'diagram photo chart vision audio description' },
  { id: 'progress', label: 'Learning Progress', keywords: 'analytics badges hours streak' },
  { id: 'settings', label: 'Accessibility & Profile', keywords: 'font dyslexia contrast spacing profile goal' },
];

const PAGE_TITLES: Record<PageId, string> = {
  landing: 'Home',
  auth: 'Account',
  dashboard: 'Overview',
  studio: 'AI Learning Studio',
  pdf: 'PDF Reader',
  tts: 'Text-to-Speech Reader',
  multilingual: 'Language Hub',
  tutor: 'AI Tutor',
  quiz: 'Quiz Center',
  image: 'Image-to-Explanation',
  progress: 'Learning Progress',
  settings: 'Accessibility & Profile',
};

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activePage,
    navigate,
    user,
    profile,
    handleSignOut,
    setFocusMode,
    isOnline,
    pendingSyncCount,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return QUICK_SEARCH_ROUTES.filter(
      (r) => r.label.toLowerCase().includes(q) || r.keywords.includes(q),
    ).slice(0, 5);
  }, [searchQuery]);

  const handleSelect = (id: PageId) => {
    navigate(id);
    setMobileOpen(false);
    setSearchQuery('');
    setSearchFocused(false);
  };

  const renderBrandMark = () => (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#6935A5] to-[#54227F] border border-[#DCCBFA]/30 shadow-[0_0_20px_-6px_rgba(166,106,255,0.75)]">
      <svg className="h-4 w-4 text-[#F3EEFC]" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M6 5h3.2v11.5H18V19H6V5z" fill="currentColor" />
        <circle cx="16.2" cy="7.5" r="2.2" fill="#DCCBFA" />
      </svg>
    </span>
  );

  const renderNav = () => (
    <div className="flex h-full flex-col bg-[#100E1C]">
      <div className="flex items-center justify-between border-b border-[#302642] px-5 py-4">
        <button
          type="button"
          onClick={() => handleSelect('landing')}
          className="flex items-center gap-2.5 text-left"
        >
          {renderBrandMark()}
          <span className="font-display text-lg font-extrabold tracking-tight text-[#F3EEFC]">
            LERNOVA
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-[#AAA0BD] hover:bg-[#261A3D] hover:text-[#F3EEFC] lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Workspace navigation" className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-3 text-xs font-medium text-[#82769A]">{group.label}</p>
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
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all whitespace-nowrap ${
                        active
                          ? 'ln-nav-active'
                          : 'border border-transparent text-[#AAA0BD] hover:bg-[#171326] hover:text-[#F3EEFC] hover:border-[#302642]'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${active ? 'text-[#DCCBFA]' : 'text-[#82769A]'}`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-[#302642] p-4">
        {user ? (
          <div className="space-y-3 rounded-2xl border border-[#302642] bg-[#171326] p-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#6935A5] to-[#261A3D] text-xs font-bold text-[#F3EEFC]">
                {profile.displayName.slice(0, 2).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#F3EEFC]">{profile.displayName}</p>
                <p className="truncate text-xs text-[#AAA0BD]">{user.email}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="ln-btn-secondary flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => handleSelect('auth')}
            className="ln-btn-primary flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold"
          >
            <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
            Sign In to Sync
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen overflow-x-clip bg-[#0B0915] text-[#F3EEFC]">
      <a href="#workspace-main" className="skip-to-main">
        Skip to main content
      </a>

      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#302642] bg-[#100E1C] lg:block">
        <div className="sticky top-0 h-screen">{renderNav()}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#05030C]/75 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-64 border-r border-[#302642] bg-[#100E1C]">
            {renderNav()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-[#302642] bg-[#0B0915]/85 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-xl border border-[#302642] bg-[#171326] p-2 text-[#DCCBFA] hover:bg-[#261A3D] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <h1 className="hidden truncate font-display text-base font-semibold text-[#F3EEFC] sm:block lg:hidden">
              {PAGE_TITLES[activePage]}
            </h1>

            {/* Global Quick Search */}
            <div className="relative hidden max-w-md flex-1 md:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#82769A]" aria-hidden="true" />
              <label htmlFor="workspace-search" className="sr-only">
                Search tools, lessons, or pages
              </label>
              <input
                id="workspace-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => window.setTimeout(() => setSearchFocused(false), 160)}
                placeholder="Search tools, PDFs, quizzes, languages…"
                className="ln-input w-full rounded-xl py-2 pl-9 pr-3 text-xs"
              />
              {searchFocused && searchResults.length > 0 && (
                <ul
                  role="listbox"
                  aria-label="Search suggestions"
                  className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-[#302642] bg-[#171326] p-1.5 shadow-2xl"
                >
                  {searchResults.map((res) => (
                    <li key={res.id}>
                      <button
                        type="button"
                        onMouseDown={() => handleSelect(res.id)}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium text-[#F3EEFC] hover:bg-[#261A3D]"
                      >
                        <span>{res.label}</span>
                        <span className="text-[11px] text-[#A66AFF]">Open</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton compact />
            <VoiceNavButton />
            <button
              type="button"
              onClick={() => setFocusMode(true)}
              aria-label="Enter Focus Reading Mode"
              className="ln-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Focus</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelect('settings')}
              aria-label="Open profile and accessibility settings"
              className="flex items-center gap-2 rounded-xl border border-[#302642] bg-[#171326] p-1.5 pr-2.5 text-xs font-medium text-[#F3EEFC] hover:border-[#A66AFF]/50 hover:bg-[#261A3D] transition-colors shrink-0"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-[#6935A5] to-[#54227F] text-[#F3EEFC]">
                <UserIcon className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span className="hidden max-w-[110px] truncate sm:inline">{profile.displayName}</span>
            </button>
          </div>
        </header>

        {!isOnline && (
          <div
            role="status"
            className="flex items-center justify-center gap-2 border-b border-[#6935A5]/40 bg-[#261A3D]/90 px-4 py-2 text-xs font-medium text-[#DCCBFA]"
          >
            <WifiOff className="h-3.5 w-3.5 text-[#A66AFF]" aria-hidden="true" />
            Offline mode — Saved notes, PDFs, TTS, and quizzes work locally. Live Gemini features require internet.
            {pendingSyncCount > 0 ? ` (${pendingSyncCount} pending sync)` : ''}
          </div>
        )}

        <main id="workspace-main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
};
