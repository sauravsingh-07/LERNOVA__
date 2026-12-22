import React, { useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGE_OPTIONS } from '../data/seedData';
import { PWAInstallButton } from '../components/PWAInstallButton';
import type { FontMode, ReaderBg } from '../types';

export const SettingsPage: React.FC = () => {
  const { profile, updateProfile, settings, updateSettings, resetSettings, user, navigate } = useApp();
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [preferredLanguage, setPreferredLanguage] = useState(profile.preferredLanguage);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(profile.dailyGoalMinutes);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      displayName: displayName.trim() || 'Learner',
      preferredLanguage,
      dailyGoalMinutes: Number(dailyGoalMinutes) || 45,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#A66AFF]">
            Saved automatically to device · Syncs to Cloud SQL when signed in
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#F3EEFC]">
            Profile &amp; Accessibility Settings
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <PWAInstallButton />
          <button
            type="button"
            onClick={resetSettings}
            className="ln-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Defaults
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Profile Form */}
        <form
          onSubmit={(e) => void handleSaveProfile(e)}
          className="ln-card space-y-4 rounded-2xl p-6 lg:col-span-5"
        >
          <h3 className="font-display text-base font-semibold text-[#F3EEFC]">
            Learner Profile
          </h3>
          {!user && (
            <div className="rounded-xl border border-[#A66AFF]/30 bg-[#261A3D]/80 p-3.5 text-xs text-[#DCCBFA]">
              Currently in local Guest Mode.{' '}
              <button
                type="button"
                onClick={() => navigate('auth')}
                className="font-semibold text-[#F3EEFC] underline hover:text-[#DCCBFA]"
              >
                Sign in with Google
              </button>{' '}
              to back up settings across devices.
            </div>
          )}

          <div>
            <label htmlFor="profile-name" className="block text-xs font-semibold text-[#DCCBFA]">
              Display name
            </label>
            <input
              id="profile-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="ln-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="profile-lang" className="block text-xs font-semibold text-[#DCCBFA]">
              Preferred learning language
            </label>
            <select
              id="profile-lang"
              value={preferredLanguage}
              onChange={(e) => setPreferredLanguage(e.target.value)}
              className="ln-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
            >
              {LANGUAGE_OPTIONS.map((l) => (
                <option key={l.code} value={l.name} className="bg-[#12101F] text-[#F3EEFC]">
                  {l.name} ({l.native})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="profile-goal" className="block text-xs font-semibold text-[#DCCBFA]">
              Daily study goal (minutes)
            </label>
            <input
              id="profile-goal"
              type="number"
              min={10}
              max={480}
              value={dailyGoalMinutes}
              onChange={(e) => setDailyGoalMinutes(Number(e.target.value))}
              className="ln-input mt-1 w-full rounded-xl px-3 py-2 font-mono text-sm tabular-nums"
            />
          </div>

          <button
            type="submit"
            className="ln-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            Save Profile Preferences
          </button>
        </form>

        {/* Accessibility Reader Controls */}
        <section className="ln-card-elevated space-y-5 rounded-2xl p-6 lg:col-span-7">
          <h3 className="font-display text-base font-semibold text-[#F3EEFC]">
            Accessibility Reader Customization
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="set-font-mode" className="block text-xs font-semibold text-[#DCCBFA]">
                Typeface mode
              </label>
              <select
                id="set-font-mode"
                value={settings.fontMode}
                onChange={(e) => updateSettings({ fontMode: e.target.value as FontMode })}
                className="ln-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
              >
                <option value="standard" className="bg-[#12101F] text-[#F3EEFC]">Standard (Plus Jakarta Sans)</option>
                <option value="dyslexia" className="bg-[#12101F] text-[#F3EEFC]">Dyslexia-Friendly (Lexend)</option>
                <option value="hyperlegible" className="bg-[#12101F] text-[#F3EEFC]">Low-Vision (Atkinson Hyperlegible)</option>
              </select>
            </div>

            <div>
              <label htmlFor="set-theme" className="block text-xs font-semibold text-[#DCCBFA]">
                Dark purple shade
              </label>
              <select
                id="set-theme"
                value={settings.theme}
                onChange={(e) => updateSettings({ theme: e.target.value as 'light' | 'dark' })}
                className="ln-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
              >
                <option value="dark" className="bg-[#12101F] text-[#F3EEFC]">Obsidian Violet</option>
                <option value="light" className="bg-[#12101F] text-[#F3EEFC]">Velvet Plum</option>
              </select>
            </div>

            <div>
              <label htmlFor="set-font-size" className="block text-xs font-semibold text-[#DCCBFA]">
                Reader font size: <span className="font-mono text-[#A66AFF] tabular-nums">{settings.fontSize}px</span>
              </label>
              <input
                id="set-font-size"
                type="range"
                min={12}
                max={28}
                step={1}
                value={settings.fontSize}
                onChange={(e) => updateSettings({ fontSize: Number(e.target.value) })}
                className="mt-2 w-full accent-[#A66AFF]"
              />
            </div>

            <div>
              <label htmlFor="set-line-spacing" className="block text-xs font-semibold text-[#DCCBFA]">
                Line spacing: <span className="font-mono text-[#A66AFF] tabular-nums">{settings.lineSpacing.toFixed(1)}x</span>
              </label>
              <input
                id="set-line-spacing"
                type="range"
                min={1.2}
                max={2.6}
                step={0.1}
                value={settings.lineSpacing}
                onChange={(e) => updateSettings({ lineSpacing: Number(e.target.value) })}
                className="mt-2 w-full accent-[#A66AFF]"
              />
            </div>

            <div>
              <label htmlFor="set-letter-spacing" className="block text-xs font-semibold text-[#DCCBFA]">
                Letter spacing: <span className="font-mono text-[#A66AFF] tabular-nums">{settings.letterSpacing.toFixed(2)}em</span>
              </label>
              <input
                id="set-letter-spacing"
                type="range"
                min={0}
                max={0.2}
                step={0.02}
                value={settings.letterSpacing}
                onChange={(e) => updateSettings({ letterSpacing: Number(e.target.value) })}
                className="mt-2 w-full accent-[#A66AFF]"
              />
            </div>

            <div>
              <label htmlFor="set-reader-bg" className="block text-xs font-semibold text-[#DCCBFA]">
                Reading surface tint
              </label>
              <select
                id="set-reader-bg"
                value={settings.readerBg}
                onChange={(e) => updateSettings({ readerBg: e.target.value as ReaderBg })}
                className="ln-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
              >
                <option value="default" className="bg-[#12101F] text-[#F3EEFC]">Royal Slate</option>
                <option value="warm" className="bg-[#12101F] text-[#F3EEFC]">Warm Plum (reduced glare)</option>
                <option value="mint" className="bg-[#12101F] text-[#F3EEFC]">Soft Dusk</option>
                <option value="sky" className="bg-[#12101F] text-[#F3EEFC]">Midnight Indigo</option>
                <option value="dark" className="bg-[#12101F] text-[#F3EEFC]">Deep Obsidian</option>
              </select>
            </div>
          </div>

          <label className="flex items-center gap-3 rounded-xl border border-[#302642] bg-[#12101F] p-3.5 text-sm font-medium text-[#F3EEFC]">
            <input
              type="checkbox"
              checked={settings.highContrast}
              onChange={(e) => updateSettings({ highContrast: e.target.checked })}
              className="h-4 w-4 accent-[#A66AFF]"
            />
            High contrast mode &amp; enhanced keyboard focus rings
          </label>

          {/* Live Preview */}
          <div>
            <p className="text-xs font-semibold text-[#AAA0BD]">Live Reader Preview</p>
            <div className="lernova-reader-surface mt-2 rounded-2xl border border-[#302642] p-5">
              Every student learns differently. Adjusting font family, spacing, and surface contrast helps
              reduce visual stress and makes dense study material easier to understand at any speed.
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
