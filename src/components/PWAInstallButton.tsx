import React, { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`ln-btn-secondary inline-flex items-center gap-2 rounded-xl whitespace-nowrap shrink-0 ${
          compact ? 'px-2.5 py-1.5 text-xs font-medium' : 'px-3.5 py-2 text-xs font-semibold'
        }`}
      >
        <Download className="h-3.5 w-3.5 text-[#A66AFF]" aria-hidden="true" />
        Install App
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="ln-btn-secondary inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5 text-[#A66AFF]" aria-hidden="true" />
          Install on iOS
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#05030C]/75 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="ios-install-title">
            <div className="ln-card-elevated w-full max-w-sm rounded-2xl p-6">
              <div className="flex items-start justify-between gap-4">
                <h3 id="ios-install-title" className="text-base font-semibold text-[#F3EEFC]">
                  Install LERNOVA on iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install instructions"
                  className="rounded-lg p-1 text-[#AAA0BD] hover:bg-[#261A3D] hover:text-[#F3EEFC]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#AAA0BD]">
                1. Tap the <strong className="text-[#F3EEFC]">Share</strong> icon in your Safari toolbar.<br />
                2. Scroll down and select <strong className="text-[#F3EEFC]">Add to Home Screen</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="ln-btn-primary mt-5 w-full rounded-xl py-2.5 text-sm font-semibold"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
