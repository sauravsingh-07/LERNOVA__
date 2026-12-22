import React from 'react';
import { X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="fixed bottom-4 right-4 z-50 flex max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role={toast.tone === 'error' ? 'alert' : 'status'}
          className={`flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-sm shadow-2xl backdrop-blur-md ${
            toast.tone === 'error'
              ? 'border-[#C084FC]/50 bg-[#2A1533]/95 text-[#F3EEFC]'
              : toast.tone === 'success'
              ? 'border-[#A66AFF]/50 bg-[#261A3D]/95 text-[#F3EEFC]'
              : 'border-[#302642] bg-[#171326]/95 text-[#DCCBFA]'
          }`}
        >
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="rounded p-0.5 text-[#AAA0BD] hover:text-[#F3EEFC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
