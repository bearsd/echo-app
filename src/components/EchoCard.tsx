"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Shuffle, Cloud } from "lucide-react";
import { Markdown } from "./Markdown";

type Memo = {
  id: number;
  content: string;
  created_at: number;
  updated_at: number;
  parent_id: number | null;
};

type EchoData = {
  memo: Memo | null;
  label?: string;
  days_ago?: number;
};

/**
 * 时间距离 → 吉卜力时段渐变。
 * 一年前 = 暮色（紫橙红） · 半年前 = 黄昏（橙黄） · 三月前 = 正午（蓝白）
 * 一月前 = 清晨（柔粉黄） · 一周内 = 微风（淡绿白）
 */
function moodForDays(d: number) {
  if (d >= 300)
    return {
      label: "一年前",
      bg: "bg-gradient-to-br from-orange-200/50 via-rose-200/40 to-violet-200/40 dark:from-orange-900/25 dark:via-rose-900/20 dark:to-violet-900/20",
      ink: "text-orange-700 dark:text-orange-200",
      dot: "bg-orange-400 dark:bg-orange-300",
      bubbles: [
        "bg-orange-300/40 dark:bg-orange-500/15",
        "bg-rose-300/30 dark:bg-rose-500/15",
        "bg-amber-300/25 dark:bg-amber-500/15",
      ],
    };
  if (d >= 150)
    return {
      label: "半年前",
      bg: "bg-gradient-to-br from-amber-200/50 via-orange-100/40 to-yellow-100/40 dark:from-amber-900/25 dark:via-orange-900/15 dark:to-yellow-900/20",
      ink: "text-amber-700 dark:text-amber-200",
      dot: "bg-amber-400 dark:bg-amber-300",
      bubbles: [
        "bg-amber-300/40 dark:bg-amber-500/15",
        "bg-orange-300/30 dark:bg-orange-500/15",
        "bg-yellow-300/25 dark:bg-yellow-500/15",
      ],
    };
  if (d >= 60)
    return {
      label: "三个月前",
      bg: "bg-gradient-to-br from-sky-200/50 via-cyan-100/40 to-blue-100/40 dark:from-sky-900/25 dark:via-cyan-900/15 dark:to-blue-900/20",
      ink: "text-sky-700 dark:text-sky-200",
      dot: "bg-sky-400 dark:bg-sky-300",
      bubbles: [
        "bg-sky-300/40 dark:bg-sky-500/15",
        "bg-cyan-300/30 dark:bg-cyan-500/15",
        "bg-blue-300/25 dark:bg-blue-500/15",
      ],
    };
  if (d >= 21)
    return {
      label: "一个月前",
      bg: "bg-gradient-to-br from-rose-100/50 via-amber-100/40 to-yellow-100/40 dark:from-rose-900/20 dark:via-amber-900/15 dark:to-yellow-900/15",
      ink: "text-rose-600 dark:text-rose-200",
      dot: "bg-rose-400 dark:bg-rose-300",
      bubbles: [
        "bg-rose-300/35 dark:bg-rose-500/15",
        "bg-amber-300/30 dark:bg-amber-500/15",
        "bg-yellow-300/25 dark:bg-yellow-500/15",
      ],
    };
  return {
    label: "前几天",
    bg: "bg-gradient-to-br from-lime-100/50 via-emerald-100/40 to-teal-100/40 dark:from-lime-900/20 dark:via-emerald-900/15 dark:to-teal-900/15",
    ink: "text-emerald-700 dark:text-emerald-200",
    dot: "bg-emerald-400 dark:bg-emerald-300",
    bubbles: [
      "bg-lime-300/35 dark:bg-lime-500/15",
      "bg-emerald-300/30 dark:bg-emerald-500/15",
      "bg-teal-300/25 dark:bg-teal-500/15",
    ],
  };
}

export function EchoCard() {
  const [data, setData] = useState<EchoData | null>(null);
  const [loading, setLoading] = useState(true);
  const [spinning, setSpinning] = useState(false);

  const load = useCallback(async (seed?: number) => {
    setLoading(true);
    try {
      const url = seed ? `/api/echo?seed=${seed}` : "/api/echo";
      const r = await fetch(url, { cache: "no-store" });
      if (r.ok) setData(await r.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading && !data) return null;
  if (!data?.memo) return null;

  const { memo, days_ago = 0 } = data;
  const m = moodForDays(days_ago);

  return (
    <div
      className={`mb-6 relative rounded-3xl ${m.bg} backdrop-blur-md p-5 animate-float-in overflow-hidden`}
    >
      {/* 飘云装饰 */}
      <div
        aria-hidden
        className={`absolute -top-10 -right-10 w-36 h-36 rounded-full ${m.bubbles[0]} blur-2xl pointer-events-none animate-drift`}
      />
      <div
        aria-hidden
        className={`absolute -bottom-12 left-1/4 w-28 h-28 rounded-full ${m.bubbles[1]} blur-2xl pointer-events-none`}
        style={{ animation: "drift 26s ease-in-out infinite reverse" }}
      />
      <div
        aria-hidden
        className={`absolute top-1/2 -left-8 w-24 h-24 rounded-full ${m.bubbles[2]} blur-xl pointer-events-none`}
      />
      {/* 小气泡 */}
      <div aria-hidden className={`absolute top-3 right-14 w-2 h-2 rounded-full ${m.bubbles[0]}`} />
      <div aria-hidden className={`absolute top-7 right-6 w-1.5 h-1.5 rounded-full ${m.bubbles[1]}`} />
      <div aria-hidden className={`absolute bottom-5 right-24 w-1 h-1 rounded-full ${m.bubbles[2]}`} />
      <div aria-hidden className={`absolute bottom-8 left-6 w-1 h-1 rounded-full ${m.bubbles[0]}`} />

      {/* 顶部标签条 */}
      <div className="relative flex items-center justify-between mb-3">
        <div className={`flex items-center gap-2 ${m.ink}`}>
          <Cloud className="w-3.5 h-3.5 opacity-70" />
          <span className="text-[11px] font-semibold tracking-wide font-handwritten">
            {m.label} · {days_ago} 天前的回响
          </span>
        </div>
        <button
          onClick={() => {
            setSpinning(true);
            load(Math.floor(Math.random() * 1_000_000));
            setTimeout(() => setSpinning(false), 600);
          }}
          className={`text-[11px] flex items-center gap-1 ${m.ink} hover:opacity-60 transition-opacity`}
          title="换一条"
        >
          <Shuffle
            className={`w-3 h-3 transition-transform ${
              spinning ? "rotate-180" : ""
            }`}
          />
          换一条
        </button>
      </div>

      {/* 引文卡 */}
      <Link
        href={`/memo/${memo.id}`}
        className="relative block rounded-2xl bg-white/65 dark:bg-zinc-900/45 backdrop-blur-sm px-5 py-4 hover:bg-white/85 dark:hover:bg-zinc-900/65 transition-colors shadow-sm"
      >
        <span
          aria-hidden
          className={`absolute -top-2 left-3 text-3xl font-serif-cn leading-none ${m.ink} opacity-60`}
        >
          &ldquo;
        </span>
        <div className="text-[14px] leading-relaxed text-zinc-700 dark:text-zinc-200 line-clamp-4 italic font-serif-cn">
          <Markdown content={memo.content} compact />
        </div>
        <div className={`mt-2 text-right text-[10px] ${m.ink} opacity-70 font-handwritten`}>
          —— {m.label}的你
        </div>
      </Link>
    </div>
  );
}
