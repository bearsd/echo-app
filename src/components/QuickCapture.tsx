"use client";

import {
  useEffect,
  useState,
  useRef,
  KeyboardEvent,
  useCallback,
} from "react";
import { Zap, Send } from "lucide-react";
import { useApp } from "@/lib/app-context";
import { useToast } from "./Toast";
import { Kbd, CmdKey } from "./Kbd";

export function QuickCapture() {
  const { refresh } = useApp();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape" && open) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => textareaRef.current?.focus());
    } else {
      setContent("");
    }
  }, [open]);

  const submit = useCallback(async () => {
    const text = content.trim();
    if (!text || saving) return;
    setSaving(true);
    try {
      const r = await fetch("/api/memos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text }),
      });
      if (r.ok) {
        const j = await r.json();
        const newId = j.memo?.id as number | undefined;
        setOpen(false);
        await refresh();
        toast.success("已记录闪念", {
          description: `"${text.slice(0, 24)}${text.length > 24 ? "…" : ""}"`,
          action: newId
            ? {
                label: "撤回",
                onClick: async () => {
                  await fetch(`/api/memos/${newId}`, { method: "DELETE" });
                  await refresh();
                  toast.info("已撤回");
                },
              }
            : undefined,
          duration: 4000,
        });
      }
    } finally {
      setSaving(false);
    }
  }, [content, saving, refresh, toast]);

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-zinc-900/30 dark:bg-black/60 backdrop-blur-sm flex items-start justify-center pt-[15vh] px-4 animate-slide-up-fade"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-zinc-900 border-2 border-candy-300 dark:border-candy-700 shadow-2xl shadow-candy-300/30 overflow-hidden animate-float-in">
        <div className="px-4 py-2 border-b border-zinc-100 dark:border-zinc-800 text-xs flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-handwritten text-candy-600 dark:text-candy-400 text-sm">
            <Zap className="w-3.5 h-3.5" />
            快速记录
          </span>
          <Kbd>Esc</Kbd>
        </div>
        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="此刻在想什么？回车保存，Shift+Enter 换行…"
          rows={4}
          className="w-full resize-none bg-transparent px-4 py-3 text-[15px] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none"
        />
        <div className="flex items-center justify-between px-4 py-2 border-t border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-1.5 text-xs text-zinc-400">
            <span>支持 Markdown · </span>
            <code className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800">
              #标签
            </code>
            <span>自动归类</span>
          </div>
          <button
            onClick={submit}
            disabled={!content.trim() || saving}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-br from-candy-400 to-candy-600 text-white text-sm font-medium shadow-sm shadow-candy-300/40 disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-md hover:shadow-candy-300/60 active:scale-95 transition-all"
          >
            <Send className="w-3.5 h-3.5" />
            <span>保存</span>
            <Kbd>↵</Kbd>
          </button>
        </div>
      </div>
    </div>
  );
}
