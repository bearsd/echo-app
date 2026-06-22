"use client";

import { Search, X } from "lucide-react";
import { useApp } from "@/lib/app-context";

export function SidebarSearch() {
  const { query, setQuery, searching } = useApp();
  const active = query.length > 0;
  return (
    <div className="px-3 py-1">
      <div className="relative">
        {/* 渐变模糊描边（聚焦/有内容时显现） */}
        <div
          aria-hidden
          className={`absolute -inset-px rounded-xl bg-gradient-to-r from-candy-300/50 via-coral-300/40 to-lemon-300/50 -z-10 blur-sm transition-opacity ${
            active ? "opacity-70" : "opacity-0"
          }`}
        />
        <Search
          className={`absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 transition-colors ${
            active ? "text-candy-500" : "text-zinc-400"
          }`}
        />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜索笔记..."
          className="w-full rounded-xl bg-white/70 dark:bg-zinc-900/50 backdrop-blur-md border border-white/60 dark:border-zinc-800/60 shadow-sm pl-9 pr-8 py-2 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-candy-400 focus:bg-white dark:focus:bg-zinc-900 transition-all"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 rounded-md flex items-center justify-center text-zinc-400 hover:text-coral-500 hover:bg-coral-50 dark:hover:bg-coral-900/30 transition-colors"
            aria-label="清空"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>
      {searching && query && (
        <p className="mt-1 px-1 text-[11px] text-candy-500 animate-pulse">
          搜索中…
        </p>
      )}
    </div>
  );
}
