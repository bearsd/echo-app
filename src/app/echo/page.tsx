"use client";

import { useState } from "react";
import { Sparkles, Wand2 } from "lucide-react";

const RANGES = [
  { key: "week", label: "本周" },
  { key: "month", label: "本月" },
  { key: "all", label: "全部" },
];

export default function EchoPage() {
  const [range, setRange] = useState("week");

  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-8">
      <div className="mb-6 flex items-center gap-2 text-base font-semibold text-zinc-900 dark:text-zinc-100">
        <Sparkles className="w-5 h-5 text-lemon-500" />
        <span>回响</span>
      </div>

      <div className="rounded-3xl bg-white dark:bg-zinc-900 border-2 border-zinc-200 dark:border-zinc-800 p-6">
        <div className="flex items-center gap-2 mb-4">
          {RANGES.map((r) => (
            <button
              key={r.key}
              onClick={() => setRange(r.key)}
              className={
                "px-3 py-1.5 rounded-xl text-sm font-medium transition-all " +
                (range === r.key
                  ? "bg-gradient-to-br from-candy-400 to-candy-600 text-white shadow-sm shadow-candy-300/40"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700")
              }
            >
              {r.label}
            </button>
          ))}
          <div className="flex-1" />
          <button
            disabled
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-br from-candy-400 to-candy-600 text-white text-sm font-medium opacity-50 cursor-not-allowed"
          >
            <Wand2 className="w-3.5 h-3.5" />
            生成回响
          </button>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-lemon-100 via-coral-100 to-candy-100 dark:from-lemon-900/20 dark:via-coral-900/20 dark:to-candy-900/20 p-8 text-center relative overflow-hidden">
          <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full bg-white/40 dark:bg-white/5 blur-2xl pointer-events-none" />
          <div className="relative">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-white/80 dark:bg-zinc-900/60 flex items-center justify-center mb-3 shadow-md">
              <Sparkles className="w-7 h-7 text-lemon-500" />
            </div>
            <p className="text-sm text-zinc-700 dark:text-zinc-300 font-medium">
              选个时间范围，让 AI 回顾你的想法
            </p>
            <p className="mt-4 inline-flex items-center gap-1 text-xs px-3 py-1 rounded-full bg-lemon-300/60 text-amber-700 dark:bg-lemon-500/20 dark:text-lemon-200 font-medium">
              <Sparkles className="w-3 h-3" />
              等接入 API key 后启用
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-mint-100 dark:bg-mint-900/20 p-4">
          <div className="text-2xl mb-2">🎯</div>
          <p className="text-xs font-semibold text-mint-500 dark:text-mint-300 mb-1">
            主题归纳
          </p>
          <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
            反复出现的关注点
          </p>
        </div>
        <div className="rounded-2xl bg-coral-100 dark:bg-coral-900/20 p-4">
          <div className="text-2xl mb-2">🔄</div>
          <p className="text-xs font-semibold text-coral-500 dark:text-coral-300 mb-1">
            观点演化
          </p>
          <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
            想法的变化和转折
          </p>
        </div>
        <div className="rounded-2xl bg-candy-100 dark:bg-candy-900/20 p-4">
          <div className="text-2xl mb-2">🌱</div>
          <p className="text-xs font-semibold text-candy-700 dark:text-candy-300 mb-1">
            可展开的种子
          </p>
          <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
            可以发展成长文
          </p>
        </div>
      </div>
    </div>
  );
}
