"use client";

import { useState, useCallback, useRef, KeyboardEvent } from "react";
import { Send, X } from "lucide-react";
import { EchoCard } from "@/components/EchoCard";
import { TagBar } from "@/components/TagBar";
import { Kbd, CmdKey } from "@/components/Kbd";
import { InspirationLogo } from "@/components/InspirationLogo";
import { useApp } from "@/lib/app-context";
import { useToast } from "@/components/Toast";

function achievementText(n: number) {
  if (n === 0) return "灵感都去哪儿啦？开始收集吧 ✨";
  if (n === 1) return "迈出了第一步 🌱";
  if (n < 5) return `已经收集了 ${n} 个灵感 🌱`;
  if (n < 20) return `${n} 个想法在闪闪发光 ✨`;
  if (n < 50) return `${n} 个闪念，开始有规模了 🌿`;
  if (n < 100) return `${n} 条灵感，你是个高产创作者 🪴`;
  if (n < 500) return `${n} 条！这是一座小花园了 🌳`;
  return `${n} 条灵感 · 一片森林 🌳`;
}

export default function Home() {
  const {
    total,
    memos,
    query,
    activeTag,
    setActiveTag,
    setQuery,
    refresh,
    tagsBump,
  } = useApp();
  const toast = useToast();

  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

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
        setContent("");
        setQuery("");
        setActiveTag(null);
        await refresh();
        textareaRef.current?.focus();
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
  }, [content, saving, refresh, setQuery, setActiveTag, toast]);

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const inSearchMode = query.trim().length > 0;
  const inTagMode = !!activeTag;

  return (
    <div className="mx-auto w-full max-w-2xl px-6 py-10">
      {/* 头部 */}
      <header className="mb-8 text-center">
        <div className="flex justify-center mb-3">
          <InspirationLogo size={104} />
        </div>
        <h1 className="text-2xl text-zinc-900 dark:text-zinc-100 font-handwritten">
          此刻在想什么？
        </h1>
        <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
          {achievementText(total)}
        </p>
      </header>

      {/* 输入区 */}
      <section className="mb-6 animate-float-in">
        <div className="rounded-2xl bg-white/85 dark:bg-zinc-900/60 backdrop-blur-md border border-zinc-200/70 dark:border-zinc-800/60 shadow-sm focus-within:border-candy-400 dark:focus-within:border-candy-500 focus-within:shadow-md focus-within:shadow-candy-200/30 transition-all">
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={onKey}
            placeholder="回车记下这个闪念… 支持 Markdown / #标签"
            rows={5}
            autoFocus
            className="w-full resize-none bg-transparent px-5 py-4 text-base text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none"
          />
          <div className="flex items-center justify-between px-4 py-2 border-t border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <Kbd>↵</Kbd>
              <span>保存</span>
              <span className="text-zinc-300 dark:text-zinc-700">·</span>
              <Kbd>
                <CmdKey />K
              </Kbd>
              <span>任意页面唤起</span>
            </div>
            <button
              onClick={submit}
              disabled={!content.trim() || saving}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-br from-candy-400 to-candy-600 text-white text-sm font-medium shadow-sm shadow-candy-300/40 disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed hover:shadow-md hover:shadow-candy-300/60 active:scale-95 transition-all"
            >
              {saving ? (
                "记录中…"
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  记录
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      <EchoCard />

      {/* 筛选状态提示 - 不再展示列表，因为列表在左侧 */}
      {(inSearchMode || inTagMode) && (
        <div className="rounded-xl bg-white/70 dark:bg-zinc-900/40 backdrop-blur-sm border border-zinc-200/60 dark:border-zinc-800/60 px-4 py-2.5 text-xs text-zinc-600 dark:text-zinc-300 flex items-center gap-2">
          {inSearchMode ? (
            <>
              🔍 搜索「{query.trim()}」 — 找到{" "}
              <strong className="text-candy-600 dark:text-candy-400">
                {memos.length}
              </strong>{" "}
              条，请看左侧
            </>
          ) : (
            <>
              🏷 标签{" "}
              <span className="text-candy-600 dark:text-candy-400">
                #{activeTag}
              </span>{" "}
              — <strong>{memos.length}</strong> 条，请看左侧
              <button
                onClick={() => setActiveTag(null)}
                className="ml-auto text-zinc-400 hover:text-coral-500"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      )}

      <div className="mt-4">
        <TagBar
          activeTag={activeTag}
          onSelect={setActiveTag}
          refreshKey={tagsBump}
        />
      </div>
    </div>
  );
}
