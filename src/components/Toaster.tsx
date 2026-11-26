"use client";

import { CheckCircle2, Info, X, XCircle } from "lucide-react";
import { useStore } from "@/lib/store";

const icons = {
  success: <CheckCircle2 className="text-brand-500" size={20} />,
  error: <XCircle className="text-rose-500" size={20} />,
  info: <Info className="text-sky-500" size={20} />,
};

export default function Toaster() {
  const { toasts, dismissToast } = useStore();
  return (
    <div className="pointer-events-none fixed bottom-4 left-4 right-4 z-[150] flex flex-col items-end gap-2 sm:left-auto" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="card pointer-events-auto flex w-full max-w-sm animate-toast-in items-start gap-3 p-4 shadow-lift">
          <span className="mt-0.5">{icons[t.kind]}</span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-ink">{t.title}</p>
            {t.body && <p className="mt-0.5 text-xs text-muted">{t.body}</p>}
          </div>
          <button onClick={() => dismissToast(t.id)} className="text-muted hover:text-ink" aria-label="Dismiss notification">
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
