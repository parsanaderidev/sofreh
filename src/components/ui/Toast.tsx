"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2, Info } from "lucide-react";

interface ToastAction {
  label: string;
  onClick: () => void;
}

interface ToastItem {
  id: number;
  message: string;
  tone: "success" | "info";
  action?: ToastAction;
}

interface ToastContextValue {
  showToast: (
    message: string,
    tone?: "success" | "info",
    action?: ToastAction
  ) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback(
    (
      message: string,
      tone: "success" | "info" = "success",
      action?: ToastAction
    ) => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev.slice(-2), { id, message, tone, action }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, action ? 4500 : 2800);
    },
    []
  );

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-20 sm:bottom-5 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 pointer-events-none w-max max-w-[92vw]"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center gap-2.5 px-4 py-2.5 rounded-[12px] bg-[#1C201E] text-[#FFFDF9] text-xs sm:text-sm font-medium border border-[#FFFDF9]/10 shadow-[0_12px_28px_-10px_rgba(28,32,30,0.28)]"
          >
            {toast.tone === "success" ? (
              <CheckCircle2 strokeWidth={1.75} className="w-4 h-4 text-[#5eead4] shrink-0" />
            ) : (
              <Info strokeWidth={1.75} className="w-4 h-4 text-[#d4d4d8] shrink-0" />
            )}
            <span>{toast.message}</span>
            {toast.action && (
              <button
                type="button"
                onClick={() => {
                  toast.action?.onClick();
                  dismiss(toast.id);
                }}
                className="ms-1 px-2 py-0.5 rounded-md bg-white/15 hover:bg-white/25 text-[#5eead4] text-xs font-semibold transition-colors cursor-pointer"
              >
                {toast.action.label}
              </button>
            )}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return { showToast: () => {} };
  }
  return ctx;
}
