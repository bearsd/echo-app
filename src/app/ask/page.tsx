"use client";

import { MessageCircle, Sparkles } from "lucide-react";

export default function AskPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-8">
      <div className="mb-6 flex items-center gap-2 text-base font-semibold text-zinc-900 dark:text-zinc-100">
        <MessageCircle className="w-5 h-5 text-candy-500" />
        <span>问我的笔记</span>
      </div>

      <div className="rounded-3xl bg-gradient-to-br from-candy-100 via-mint-100 to-sky-soft-100 dark:from-candy-900/30 dark:via-mint-900/20 dark:to-sky-soft-500/10 p-10 text-center relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-white/30 dark:bg-white/5 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-8 w-28 h-28 rounded-full bg-mint-300/30 dark:bg-mint-500/10 blur-3xl pointer-events-none" />

        <div className="relative">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-white/80 dark:bg-zinc-900/60 flex items-center justify-center mb-4 shadow-md animate-wiggle">
            <MessageCircle className="w-8 h-8 text-candy-500" />
          </div>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
            和你的全部笔记对话
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-md mx-auto">
            AI 会基于你所有的闪念回答。
            <br />
            比如：
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2 max-w-md mx-auto">
            {[
              "我最近在关注什么？",
              "我对 AI 的看法是什么？",
              "想法有没有变化？",
            ].map((q) => (
              <span
                key={q}
                className="text-xs px-3 py-1.5 rounded-full bg-white/70 dark:bg-zinc-900/40 text-zinc-700 dark:text-zinc-300 backdrop-blur-sm"
              >
                {q}
              </span>
            ))}
          </div>
          <p className="mt-6 inline-flex items-center gap-1 text-xs px-3 py-1 rounded-full bg-lemon-300/60 text-amber-700 dark:bg-lemon-500/20 dark:text-lemon-200 font-medium">
            <Sparkles className="w-3 h-3" />
            等接入 API key 后启用
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-2xl bg-white dark:bg-zinc-900 border-2 border-zinc-200 dark:border-zinc-800 px-4 py-3">
        <input
          disabled
          placeholder="问问我的全部笔记..."
          className="w-full bg-transparent text-sm text-zinc-400 placeholder:text-zinc-400 focus:outline-none cursor-not-allowed"
        />
      </div>
    </div>
  );
}
