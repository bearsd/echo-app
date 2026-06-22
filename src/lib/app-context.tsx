"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  ReactNode,
} from "react";

export type Memo = {
  id: number;
  content: string;
  created_at: number;
  updated_at: number;
  parent_id: number | null;
  tags?: string[];
};

type AppCtx = {
  memos: Memo[];
  total: number;
  loading: boolean;
  searching: boolean;

  query: string;
  setQuery: (v: string) => void;
  activeTag: string | null;
  setActiveTag: (t: string | null) => void;

  refresh: () => Promise<void>;
  tagsBump: number;
};

const Ctx = createContext<AppCtx | null>(null);

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp must be inside <AppProvider>");
  return v;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [memos, setMemos] = useState<Memo[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [tagsBump, setTagsBump] = useState(0);

  // 从 URL ?tag=xxx 初始化
  useEffect(() => {
    if (typeof window === "undefined") return;
    const sp = new URLSearchParams(window.location.search);
    const t = sp.get("tag");
    if (t) setActiveTag(t);
  }, []);

  // 主加载 + debounce
  useEffect(() => {
    const q = query.trim();
    let cancelled = false;
    const run = async () => {
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      if (activeTag) params.set("tag", activeTag);
      const url = params.toString()
        ? `/api/memos?${params.toString()}`
        : "/api/memos";
      try {
        const r = await fetch(url, { cache: "no-store" });
        const j = await r.json();
        if (cancelled) return;
        const list: Memo[] = j.memos ?? [];
        setMemos(list);
        if (q || activeTag) {
          // 顶部"已累积 N 条"始终展示全量
          const r2 = await fetch("/api/memos", { cache: "no-store" });
          const j2 = await r2.json();
          if (!cancelled) setTotal((j2.memos ?? []).length);
        } else {
          setTotal(list.length);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
          setSearching(false);
        }
      }
    };
    if (q) {
      setSearching(true);
      const t = setTimeout(run, 200);
      return () => {
        cancelled = true;
        clearTimeout(t);
      };
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [query, activeTag]);

  const refresh = useCallback(async () => {
    const q = query.trim();
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (activeTag) params.set("tag", activeTag);
    const url = params.toString()
      ? `/api/memos?${params.toString()}`
      : "/api/memos";
    const r = await fetch(url, { cache: "no-store" });
    const j = await r.json();
    setMemos(j.memos ?? []);
    if (q || activeTag) {
      const r2 = await fetch("/api/memos", { cache: "no-store" });
      const j2 = await r2.json();
      setTotal((j2.memos ?? []).length);
    } else {
      setTotal((j.memos ?? []).length);
    }
    setTagsBump((v) => v + 1);
  }, [query, activeTag]);

  return (
    <Ctx.Provider
      value={{
        memos,
        total,
        loading,
        searching,
        query,
        setQuery,
        activeTag,
        setActiveTag,
        refresh,
        tagsBump,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
