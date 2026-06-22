"use client";

import { useEffect, useState } from "react";
import { X, Sparkles, MessageCircle, Send, FileText } from "lucide-react";
import { AIBrainLogo } from "./AIBrainLogo";

type Props = {
  memoId?: number;
};

type MemoCtx = {
  id: number;
  content: string;
};

export function AIPanel({ memoId }: Props) {
  const [collapsed, setCollapsed] = useState(false);
  const [ctx, setCtx] = useState<MemoCtx | null>(null);

  // 在 memo 详情页时，拉一次内容做 AI 上下文展示
  useEffect(() => {
    if (!memoId) {
      setCtx(null);
      return;
    }
    let cancelled = false;
    fetch(`/api/memos/${memoId}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => {
        if (!cancelled && j.memo) {
          setCtx({ id: j.memo.id, content: j.memo.content });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [memoId]);

  if (collapsed) {
    return (
      <button
        onClick={() => setCollapsed(false)}
        className="fixed right-4 bottom-4 z-30 w-14 h-14 rounded-full bg-white/90 dark:bg-zinc-900/80 backdrop-blur-md shadow-lg shadow-zinc-900/15 hover:scale-110 active:scale-95 transition-transform flex items-center justify-center border border-white/60 dark:border-zinc-800/60"
        title="展开面板"
      >
        <AIBrainLogo size={40} />
      </button>
    );
  }

  const inMemoMode = !!memoId && !!ctx;

  return (
    <aside className="relative w-[360px] shrink-0 h-screen p-3">
      <div className="relative h-full rounded-2xl bg-white/70 dark:bg-zinc-900/55 backdrop-blur-xl border border-white/60 dark:border-zinc-800/60 shadow-sm shadow-zinc-900/5 overflow-hidden flex flex-col">
        <div
          aria-hidden
          className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-lemon-400 via-coral-400 to-candy-400"
        />
        <div
          aria-hidden
          className="absolute -top-12 -right-8 w-40 h-40 rounded-full bg-candy-300/30 blur-3xl pointer-events-none"
        />
        <div
          aria-hidden
          className="absolute top-1/3 -left-12 w-32 h-32 rounded-full bg-mint-300/25 blur-3xl pointer-events-none"
        />
        <div
          aria-hidden
          className="absolute -bottom-10 right-1/4 w-36 h-36 rounded-full bg-lemon-300/25 blur-3xl pointer-events-none"
        />

        <div className="relative flex flex-col h-full">
          <PanelHeader
            title={inMemoMode ? "针对这条聊聊" : "和 AI 一起脑暴"}
            subtitle={inMemoMode ? "AI 会基于这条 + 相关历史展开" : "让想法继续发酵"}
            onClose={() => setCollapsed(true)}
          />
          <Divider />

          <div className="flex-1 overflow-y-auto px-4 pt-3 pb-3 space-y-3">
            {/* 主入口卡 */}
            <div className="rounded-2xl bg-white/70 dark:bg-zinc-900/40 backdrop-blur-sm border border-white/60 dark:border-zinc-800/60 shadow-sm p-5 text-center">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-candy-100 via-mint-100 to-sky-soft-100 dark:from-candy-900/40 dark:via-mint-900/30 dark:to-sky-soft-500/20 flex items-center justify-center mb-3 shadow-sm">
                {inMemoMode ? (
                  <MessageCircle className="w-6 h-6 text-candy-500" />
                ) : (
                  <Sparkles className="w-6 h-6 text-candy-500" />
                )}
              </div>
              <p className="text-sm text-zinc-800 dark:text-zinc-200 font-semibold mb-1">
                {inMemoMode ? "深入这条闪念" : "和你的全部笔记对话"}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                {inMemoMode
                  ? "让 AI 苏格拉底式追问，把零碎想法展开成完整观点"
                  : "比如：「我最近在关注什么？」「我对 AI 的看法变了没？」"}
              </p>
              <p className="mt-3 inline-block text-[11px] px-2 py-0.5 rounded-full bg-lemon-300/60 text-amber-700 dark:bg-lemon-500/20 dark:text-lemon-200 font-medium">
                ⏳ 等接入 API key
              </p>
            </div>

            {/* 上下文卡 - 仅 memo 模式 */}
            {inMemoMode && ctx && (
              <div className="rounded-2xl bg-white/60 dark:bg-zinc-900/35 backdrop-blur-sm border border-candy-200/60 dark:border-candy-800/40 p-3">
                <p className="text-[11px] font-semibold text-candy-600 dark:text-candy-300 mb-1.5 flex items-center gap-1">
                  <FileText className="w-3 h-3" />
                  当前上下文
                </p>
                <p className="text-xs text-zinc-700 dark:text-zinc-300 line-clamp-3 leading-relaxed">
                  {ctx.content}
                </p>
              </div>
            )}

            {/* 建议提问卡 */}
            <div className="rounded-2xl bg-white/50 dark:bg-zinc-900/30 backdrop-blur-sm border border-white/40 dark:border-zinc-800/40 p-3">
              <p className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 mb-2">
                💡 试试这样问
              </p>
              <div className="space-y-1.5">
                {(inMemoMode
                  ? [
                      "这背后真正的动机是什么？",
                      "我以前有没有类似的想法？",
                      "如果反过来想会怎样？",
                    ]
                  : [
                      "我最近在关注什么？",
                      "整理一下本周的想法",
                      "我对 X 的看法变了吗？",
                    ]
                ).map((q) => (
                  <button
                    key={q}
                    disabled
                    className="w-full text-left text-xs px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-800/40 text-zinc-600 dark:text-zinc-300 cursor-not-allowed opacity-70 hover:opacity-100 transition-opacity"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <Divider />
          <div className="px-3 pt-2 pb-3">
            <AIPrompt inMemoMode={inMemoMode} />
          </div>
        </div>
      </div>
    </aside>
  );
}

function Divider() {
  return (
    <div className="px-4 my-0.5">
      <div className="h-px bg-gradient-to-r from-transparent via-zinc-200/80 to-transparent dark:via-zinc-800/60" />
    </div>
  );
}

function PanelHeader({
  title,
  subtitle,
  onClose,
}: {
  title: string;
  subtitle: string;
  onClose: () => void;
}) {
  return (
    <div className="flex items-center justify-between px-4 pt-3 pb-2">
      <div className="flex items-center gap-2">
        <AIBrainLogo size={36} />
        <div className="flex flex-col leading-tight">
          <span className="text-[15px] font-handwritten text-zinc-900 dark:text-zinc-100">
            {title}
          </span>
          <span className="text-[10px] text-zinc-500 dark:text-zinc-400">
            {subtitle}
          </span>
        </div>
      </div>
      <button
        onClick={onClose}
        className="w-7 h-7 rounded-lg flex items-center justify-center text-zinc-400 hover:text-coral-500 hover:bg-coral-50 dark:hover:bg-coral-900/30 transition-colors"
        aria-label="折叠"
        title="折叠面板"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

function AIPrompt({ inMemoMode }: { inMemoMode: boolean }) {
  return (
    <div>
      <div className="relative rounded-xl bg-white/80 dark:bg-zinc-900/60 backdrop-blur-md shadow-sm">
        <div
          aria-hidden
          className="absolute -inset-px rounded-xl bg-gradient-to-r from-candy-300/50 via-coral-300/50 to-lemon-300/50 -z-10 blur-sm opacity-50"
        />
        <input
          disabled
          placeholder={
            inMemoMode ? "针对这条聊聊..." : "问问我的全部笔记..."
          }
          className="w-full bg-transparent pl-3 pr-10 py-2 text-xs text-zinc-700 dark:text-zinc-200 placeholder:text-zinc-400 focus:outline-none cursor-not-allowed"
        />
        <button
          disabled
          className="absolute right-1.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md bg-gradient-to-br from-candy-400 to-candy-600 text-white flex items-center justify-center opacity-50 cursor-not-allowed"
          title="发送（等 key）"
        >
          <Send className="w-3 h-3" />
        </button>
      </div>
      <p className="mt-1.5 text-[10px] text-zinc-400 text-center flex items-center justify-center gap-1">
        <Sparkles className="w-2.5 h-2.5" />
        {inMemoMode ? "对话可以提炼回这条闪念" : "提炼对话为新闪念"}
      </p>
    </div>
  );
}
