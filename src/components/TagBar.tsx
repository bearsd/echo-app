"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { paletteForTag } from "@/lib/palette";

type TagInfo = { name: string; count: number };

type Props = {
  activeTag: string | null;
  onSelect: (tag: string | null) => void;
  refreshKey?: number;
};

export function TagBar({ activeTag, onSelect, refreshKey = 0 }: Props) {
  const [tags, setTags] = useState<TagInfo[]>([]);

  useEffect(() => {
    fetch("/api/tags", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => setTags(j.tags ?? []))
      .catch(() => {});
  }, [refreshKey]);

  if (!tags.length && !activeTag) return null;

  return (
    <div className="mb-4 flex flex-wrap gap-1.5 items-center">
      {activeTag && (
        <button
          onClick={() => onSelect(null)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-300 dark:hover:bg-zinc-700 transition-colors"
        >
          <X className="w-3 h-3" />
          清除
        </button>
      )}
      {tags.map((t) => {
        const active = t.name === activeTag;
        const pal = paletteForTag(t.name);
        return (
          <button
            key={t.name}
            onClick={() => onSelect(active ? null : t.name)}
            className={
              "px-2.5 py-1 rounded-full text-xs font-medium transition-all " +
              (active
                ? "bg-gradient-to-br from-candy-400 to-candy-600 text-white shadow-sm"
                : `${pal.bg} ${pal.text} hover:scale-105`)
            }
          >
            #{t.name}
            <span className="ml-1 opacity-60 font-normal">{t.count}</span>
          </button>
        );
      })}
    </div>
  );
}
