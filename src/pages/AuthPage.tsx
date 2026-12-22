import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AuthPage: React.FC = () => {
  const { handleGoogleSignIn, enterGuestMode, navigate, user } = useApp();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');

  const onGoogleClick = async () => {
    setBusy(true);
    setError('');
    try {
      await handleGoogleSignIn();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Google sign-in popup was closed or blocked. Try again or continue in Guest Mode.',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9FC] dark:bg-[#0B0F1A]">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4 dark:border-slate-800 dark:bg-[#0E1422]">
        <button
          type="button"
          onClick={() => navigate('landing')}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Home
        </button>
        <span className="font-display text-lg font-extrabold tracking-tight text-indigo-700 dark:text-indigo-400">
          LERNOVA
        </span>
        <div className="w-24" aria-hidden="true" />
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 items-center px-6 py-12">
        <div className="grid w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:grid-cols-12 dark:border-slate-800 dark:bg-[#121826]">
          <div className="flex flex-col justify-between bg-indigo-700 p-8 text-white md:col-span-5 dark:bg-indigo-950">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight">
                Your personal inclusive learning space
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-indigo-100">
                Sign in with Google to save your simplified notes, uploaded PDFs, quiz scores, and
                accessibility preferences securely in PostgreSQL.
              </p>
            </div>
            <ul className="mt-8 space-y-3 text-sm text-indigo-100">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-300" aria-hidden="true" />
                Private per-user study library
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-300" aria-hidden="true" />
                Offline IndexedDB caching with cloud sync
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-300" aria-hidden="true" />
                Synced reading fonts & speed settings
              </li>
            </ul>
          </div>

          <div className="p-8 md:col-span-7">
            <div className="inline-flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800" role="tablist" aria-label="Account mode">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signin'}
                onClick={() => setMode('signin')}
                className={`rounded-md px-4 py-1.5 text-xs font-semibold transition-colors ${
                  mode === 'signin'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                onClick={() => setMode('signup')}
                className={`rounded-md px-4 py-1.5 text-xs font-semibold transition-colors ${
                  mode === 'signup'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Create Account
              </button>
            </div>

            <h2 className="mt-6 font-display text-xl font-bold text-slate-950 dark:text-white">
              {mode === 'signin' ? 'Welcome back to LERNOVA' : 'Start learning without limits'}
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {mode === 'signin'
                ? 'Continue with your verified Google account for cross-device sync.'
                : 'One click with Google creates your private profile, study progress, and offline library.'}
            </p>

            {user ? (
              <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
                You are already signed in as <strong>{user.email}</strong>.
                <button
                  type="button"
                  onClick={() => navigate('dashboard')}
                  className="mt-3 block w-full rounded-lg bg-indigo-600 py-2.5 text-center text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Go to Dashboard
                </button>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                <button
                  type="button"
                  onClick={onGoogleClick}
                  disabled={busy}
                  className="flex w-full items-center justify-center gap-3 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  {busy
                    ? 'Connecting with Google…'
                    : mode === 'signin'
                    ? 'Continue with Google'
                    : 'Sign Up with Google'}
                </button>

                {error && (
                  <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                    {error}
                  </p>
                )}

                <div className="relative py-2 text-center text-xs text-slate-400">
                  <span className="bg-white px-3 dark:bg-[#121826]">or explore immediately</span>
                </div>

                <button
                  type="button"
                  onClick={enterGuestMode}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Continue in Local Guest Mode
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Authentication uses Google Sign-In backed by Firebase Auth. Guest mode saves your
                  notes, quiz history, and accessibility settings locally on this device in IndexedDB.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
