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
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Saved automatically to device · Syncs to Cloud SQL when signed in
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-slate-950 dark:text-white">
            Profile & Accessibility Settings
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <PWAInstallButton />
          <button
            type="button"
            onClick={resetSettings}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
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
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-[#121826]"
        >
          <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
            Learner Profile
          </h3>
          {!user && (
            <div className="rounded-xl bg-indigo-50/70 p-3.5 text-xs text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200">
              Currently in local Guest Mode.{' '}
              <button
                type="button"
                onClick={() => navigate('auth')}
                className="font-semibold underline"
              >
                Sign in with Google
              </button>{' '}
              to back up settings across devices.
            </div>
          )}

          <div>
            <label htmlFor="profile-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Display name
            </label>
            <input
              id="profile-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          <div>
            <label htmlFor="profile-lang" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Preferred learning language
            </label>
            <select
              id="profile-lang"
              value={preferredLanguage}
              onChange={(e) => setPreferredLanguage(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              {LANGUAGE_OPTIONS.map((l) => (
                <option key={l.code} value={l.name}>
                  {l.name} ({l.native})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="profile-goal" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Daily study goal (minutes)
            </label>
            <input
              id="profile-goal"
              type="number"
              min={10}
              max={480}
              value={dailyGoalMinutes}
              onChange={(e) => setDailyGoalMinutes(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono tabular-nums dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            Save Profile Preferences
          </button>
        </form>

        {/* Accessibility Reader Controls */}
        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-[#121826]">
          <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
            Accessibility Reader Customization
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="set-font-mode" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Typeface mode
              </label>
              <select
                id="set-font-mode"
                value={settings.fontMode}
                onChange={(e) => updateSettings({ fontMode: e.target.value as FontMode })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="standard">Standard (DM Sans)</option>
                <option value="dyslexia">Dyslexia-Friendly (Lexend)</option>
                <option value="hyperlegible">Low-Vision (Atkinson Hyperlegible)</option>
              </select>
            </div>

            <div>
              <label htmlFor="set-theme" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Interface theme
              </label>
              <select
                id="set-theme"
                value={settings.theme}
                onChange={(e) => updateSettings({ theme: e.target.value as 'light' | 'dark' })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="light">Light Mode</option>
                <option value="dark">Dark Mode</option>
              </select>
            </div>

            <div>
              <label htmlFor="set-font-size" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Reader font size: <span className="font-mono tabular-nums">{settings.fontSize}px</span>
              </label>
              <input
                id="set-font-size"
                type="range"
                min={12}
                max={28}
                step={1}
                value={settings.fontSize}
                onChange={(e) => updateSettings({ fontSize: Number(e.target.value) })}
                className="mt-2 w-full accent-indigo-600"
              />
            </div>

            <div>
              <label htmlFor="set-line-spacing" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Line spacing: <span className="font-mono tabular-nums">{settings.lineSpacing.toFixed(1)}x</span>
              </label>
              <input
                id="set-line-spacing"
                type="range"
                min={1.2}
                max={2.6}
                step={0.1}
                value={settings.lineSpacing}
                onChange={(e) => updateSettings({ lineSpacing: Number(e.target.value) })}
                className="mt-2 w-full accent-indigo-600"
              />
            </div>

            <div>
              <label htmlFor="set-letter-spacing" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Letter spacing: <span className="font-mono tabular-nums">{settings.letterSpacing.toFixed(2)}em</span>
              </label>
              <input
                id="set-letter-spacing"
                type="range"
                min={0}
                max={0.2}
                step={0.02}
                value={settings.letterSpacing}
                onChange={(e) => updateSettings({ letterSpacing: Number(e.target.value) })}
                className="mt-2 w-full accent-indigo-600"
              />
            </div>

            <div>
              <label htmlFor="set-reader-bg" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Reading background tint
              </label>
              <select
                id="set-reader-bg"
                value={settings.readerBg}
                onChange={(e) => updateSettings({ readerBg: e.target.value as ReaderBg })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="default">Neutral White / Slate</option>
                <option value="warm">Warm Cream (reduced glare)</option>
                <option value="mint">Soft Mint</option>
                <option value="sky">Calm Sky</option>
                <option value="dark">Deep Dark</option>
              </select>
            </div>
          </div>

          <label className="flex items-center gap-3 rounded-xl border border-slate-200 p-3.5 text-sm font-medium text-slate-800 dark:border-slate-800 dark:text-slate-200">
            <input
              type="checkbox"
              checked={settings.highContrast}
              onChange={(e) => updateSettings({ highContrast: e.target.checked })}
              className="h-4 w-4 accent-indigo-600"
            />
            High contrast mode & enhanced keyboard focus rings
          </label>

          {/* Live Preview */}
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Live Reader Preview</p>
            <div className="lernova-reader-surface mt-2 rounded-xl border border-slate-200 p-5 dark:border-slate-700">
              Every student learns differently. Adjusting font family, spacing, and surface contrast helps
              reduce visual stress and makes dense study material easier to understand at any speed.
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
