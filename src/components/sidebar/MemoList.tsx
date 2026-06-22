"use client";

import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { useApp } from "@/lib/app-context";
import { paletteForMemo } from "@/lib/palette";

function shortTitle(content: string, max = 26): string {
  const firstLine = content
    .replace(/^#+\s+/, "")
    .replace(/[*_`>#]/g, "")
    .split("\n")
    .map((l) => l.trim())
    .find((l) => l.length > 0);
  if (!firstLine) return "无内容";
  if (Array.from(firstLine).length <= max) return firstLine;
  return Array.from(firstLine).slice(0, max).join("") + "…";
}

function hm(ts: number) {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, "0")}:${String(
    d.getMinutes()
  ).padStart(2, "0")}`;
}

function bucket(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) return "今天";
  const y = new Date(now.getTime() - 86400000);
  if (d.toDateString() === y.toDateString()) return "昨天";
  const diff = (now.getTime() - ts) / 86400000;
  if (diff < 7) return "本周";
  if (diff < 30) return "本月";
  return "更早";
}

export function MemoList() {
  const { memos, query, activeTag, searching, loading } = useApp();
  const params = useParams<{ id?: string }>();
  const pathname = usePathname();
  const currentId =
    pathname?.startsWith("/memo") && params?.id ? Number(params.id) : null;

  // 按时间桶分组
  const groups: { label: string; items: typeof memos }[] = [];
  const map = new Map<string, typeof memos>();
  for (const m of memos) {
    const k = bucket(m.created_at);
    if (!map.has(k)) {
      const arr: typeof memos = [];
      map.set(k, arr);
      groups.push({ label: k, items: arr });
    }
    map.get(k)!.push(m);
  }

  const inFilter = !!query.trim() || !!activeTag;

  return (
    <div className="flex-1 overflow-y-auto px-2 pb-2">
      {/* 状态提示条 */}
      <div className="px-3 py-2 text-xs font-handwritten text-zinc-500 dark:text-zinc-400 flex items-center justify-between">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-gradient-to-br from-candy-400 to-candy-600" />
          {inFilter ? "筛选结果" : "记录清单"}
        </span>
        <span className="px-1.5 py-0.5 rounded-full bg-candy-100 dark:bg-candy-900/40 text-candy-700 dark:text-candy-300 text-[10px] font-sans font-medium">
          {searching ? "…" : memos.length}
        </span>
      </div>

      {loading ? (
        <p className="px-3 py-4 text-xs text-zinc-400 text-center">加载中…</p>
      ) : memos.length === 0 ? (
        <div className="px-3 py-6 text-center">
          <div className="text-2xl mb-1 opacity-60">
            {inFilter ? "🔍" : "💭"}
          </div>
          <p className="text-[11px] text-zinc-400 italic leading-relaxed">
            {inFilter ? "没找到匹配的闪念" : "在中央写下第一条吧"}
          </p>
        </div>
      ) : (
        groups.map((g) => (
          <div key={g.label} className="mb-2">
            <div className="px-3 py-1 text-[11px] font-medium text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5">
              <span className="inline-block w-1 h-1 rounded-full bg-candy-300" />
              {g.label}
            </div>
            {g.items.map((m) => {
              const pal = paletteForMemo(m.id);
              const active = currentId === m.id;
              return (
                <Link
                  key={m.id}
                  href={`/memo/${m.id}`}
                  className={
                    "relative block px-3 py-2 rounded-lg mx-0.5 transition-all overflow-hidden " +
                    (active
                      ? "bg-gradient-to-r from-candy-100/90 to-candy-50/60 dark:from-candy-900/40 dark:to-candy-800/20 shadow-sm"
                      : "hover:bg-white/70 dark:hover:bg-zinc-800/40 hover:translate-x-0.5")
                  }
                >
                  {/* 左侧情绪色条 */}
                  <span
                    aria-hidden
                    className={`absolute left-0 top-1.5 bottom-1.5 w-[2.5px] rounded-r-full ${pal.bar}`}
                  />
                  <div
                    className={
                      "text-[13px] truncate leading-tight " +
                      (active
                        ? "text-candy-700 dark:text-candy-200 font-medium"
                        : "text-zinc-700 dark:text-zinc-300")
                    }
                  >
                    {shortTitle(m.content)}
                  </div>
                  <div className="text-[10px] text-zinc-400 mt-0.5">
                    {hm(m.created_at)}
                    {m.tags && m.tags.length > 0 && (
                      <span className="ml-1.5 text-candy-500 dark:text-candy-400">
                        {m.tags.map((t) => `#${t}`).join(" ")}
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        ))
      )}
    </div>
  );
}
