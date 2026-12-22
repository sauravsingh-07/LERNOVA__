import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';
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
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[#0B0915] text-[#F3EEFC]">
      <div
        aria-hidden="true"
        className="ln-ambient-glow pointer-events-none fixed top-0 left-1/2 h-[480px] w-[480px] -translate-x-1/2 rounded-full opacity-60 blur-3xl"
      />

      <header className="relative z-10 flex items-center justify-between border-b border-[#302642] bg-[#100E1C]/90 px-6 py-4 backdrop-blur-xl">
        <button
          type="button"
          onClick={() => navigate('landing')}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#AAA0BD] transition-colors hover:text-[#F3EEFC]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Home
        </button>
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#A66AFF] to-[#54227F] text-[#F3EEFC]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight text-[#F3EEFC]">
            LERNOVA
          </span>
        </div>
        <div className="w-24" aria-hidden="true" />
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 items-center px-6 py-12">
        <div className="ln-card-elevated grid w-full overflow-hidden rounded-3xl md:grid-cols-12">
          <div className="ln-card-gradient flex flex-col justify-between p-8 md:col-span-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#DCCBFA]/90">
                Learn Without Limits
              </p>
              <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#F3EEFC]">
                Your personal inclusive learning space
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#DCCBFA]/90">
                Sign in with Google to save your simplified notes, uploaded PDFs, quiz scores, and
                accessibility preferences securely in PostgreSQL.
              </p>
            </div>
            <ul className="mt-8 space-y-3 text-sm text-[#F3EEFC]/90">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#DCCBFA]" aria-hidden="true" />
                Private per-user study library
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#DCCBFA]" aria-hidden="true" />
                Offline IndexedDB caching with cloud sync
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#DCCBFA]" aria-hidden="true" />
                Synced reading fonts &amp; speed settings
              </li>
            </ul>
          </div>

          <div className="bg-[#171326] p-8 md:col-span-7">
            <div
              className="inline-flex rounded-xl border border-[#302642] bg-[#12101F] p-1"
              role="tablist"
              aria-label="Account mode"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signin'}
                onClick={() => setMode('signin')}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-all ${
                  mode === 'signin'
                    ? 'bg-[#261A3D] text-[#F3EEFC] shadow-sm ring-1 ring-[#A66AFF]/35'
                    : 'text-[#AAA0BD] hover:text-[#F3EEFC]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                onClick={() => setMode('signup')}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-all ${
                  mode === 'signup'
                    ? 'bg-[#261A3D] text-[#F3EEFC] shadow-sm ring-1 ring-[#A66AFF]/35'
                    : 'text-[#AAA0BD] hover:text-[#F3EEFC]'
                }`}
              >
                Create Account
              </button>
            </div>

            <h2 className="mt-6 font-display text-xl font-bold text-[#F3EEFC]">
              {mode === 'signin' ? 'Welcome back to LERNOVA' : 'Start learning without limits'}
            </h2>
            <p className="mt-2 text-sm text-[#AAA0BD]">
              {mode === 'signin'
                ? 'Continue with your verified Google account for cross-device sync.'
                : 'One click with Google creates your private profile, study progress, and offline library.'}
            </p>

            {user ? (
              <div className="mt-6 rounded-2xl border border-[#A66AFF]/35 bg-[#261A3D]/80 p-4 text-sm text-[#DCCBFA]">
                You are already signed in as <strong className="text-[#F3EEFC]">{user.email}</strong>.
                <button
                  type="button"
                  onClick={() => navigate('dashboard')}
                  className="ln-btn-primary mt-3 block w-full rounded-xl py-2.5 text-center text-sm font-semibold"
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
                  className="ln-btn-primary flex w-full items-center justify-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold disabled:opacity-60"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  {busy
                    ? 'Connecting with Google…'
                    : mode === 'signin'
                    ? 'Continue with Google'
                    : 'Sign Up with Google'}
                </button>

                {error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-[#E2A8F0]/35 bg-[#2E1436] p-3 text-xs text-[#DCCBFA]"
                  >
                    {error}
                  </p>
                )}

                <div className="relative py-2 text-center text-xs text-[#AAA0BD]">
                  <span className="absolute inset-x-0 top-1/2 h-px bg-[#302642]" aria-hidden="true" />
                  <span className="relative bg-[#171326] px-3">or explore immediately</span>
                </div>

                <button
                  type="button"
                  onClick={enterGuestMode}
                  className="ln-btn-secondary flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold"
                >
                  Continue in Local Guest Mode
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <p className="text-xs leading-relaxed text-[#AAA0BD]">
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
