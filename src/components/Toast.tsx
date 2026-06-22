"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  ReactNode,
} from "react";
import { Check, AlertCircle, Sparkles, RotateCcw } from "lucide-react";

type ToastTone = "success" | "info" | "error";

type Toast = {
  id: number;
  tone: ToastTone;
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
};

type ToastCtx = {
  push: (t: Omit<Toast, "id"> & { duration?: number }) => void;
  success: (title: string, opts?: Partial<Toast> & { duration?: number }) => void;
  error: (title: string, opts?: Partial<Toast> & { duration?: number }) => void;
  info: (title: string, opts?: Partial<Toast> & { duration?: number }) => void;
};

const Ctx = createContext<ToastCtx | null>(null);

export function useToast() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useToast must be inside <ToastProvider>");
  return v;
}

let _id = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<(Toast & { dismissAt: number })[]>([]);

  const push = useCallback(
    (t: Omit<Toast, "id"> & { duration?: number }) => {
      const id = ++_id;
      const duration = t.duration ?? 3000;
      setToasts((prev) => [
        ...prev,
        { ...t, id, dismissAt: Date.now() + duration },
      ]);
    },
    []
  );

  // 自动清理
  useEffect(() => {
    if (!toasts.length) return;
    const next = Math.min(...toasts.map((t) => t.dismissAt));
    const ms = Math.max(0, next - Date.now());
    const timer = setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.dismissAt > Date.now()));
    }, ms);
    return () => clearTimeout(timer);
  }, [toasts]);

  const ctx: ToastCtx = {
    push,
    success: (title, opts) =>
      push({
        tone: "success",
        icon: <Check className="w-4 h-4" />,
        title,
        ...opts,
      }),
    error: (title, opts) =>
      push({
        tone: "error",
        icon: <AlertCircle className="w-4 h-4" />,
        title,
        ...opts,
      }),
    info: (title, opts) =>
      push({
        tone: "info",
        icon: <Sparkles className="w-4 h-4" />,
        title,
        ...opts,
      }),
  };

  return (
    <Ctx.Provider value={ctx}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 items-end pointer-events-none">
        {toasts.map((t) => {
          const toneCls =
            t.tone === "success"
              ? "from-mint-300 to-mint-400 text-emerald-900"
              : t.tone === "error"
              ? "from-coral-300 to-coral-400 text-rose-900"
              : "from-candy-300 to-candy-400 text-white";
          return (
            <div
              key={t.id}
              className={`pointer-events-auto animate-slide-up-fade rounded-2xl bg-gradient-to-br ${toneCls} shadow-lg shadow-zinc-900/10 px-4 py-3 min-w-[240px] max-w-sm flex items-start gap-3`}
            >
              {t.icon && <div className="mt-0.5">{t.icon}</div>}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{t.title}</p>
                {t.description && (
                  <p className="text-xs opacity-80 mt-0.5">{t.description}</p>
                )}
              </div>
              {t.action && (
                <button
                  onClick={() => {
                    t.action!.onClick();
                    setToasts((prev) => prev.filter((x) => x.id !== t.id));
                  }}
                  className="flex items-center gap-1 text-xs font-medium bg-white/30 hover:bg-white/50 rounded-lg px-2 py-1 transition-colors shrink-0"
                >
                  <RotateCcw className="w-3 h-3" />
                  {t.action.label}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </Ctx.Provider>
  );
}
