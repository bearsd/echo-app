"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, useCallback, useRef, KeyboardEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Pencil,
  Copy,
  Trash2,
  X,
  Check,
  Hash,
} from "lucide-react";
import { Markdown } from "@/components/Markdown";
import { Kbd, CmdKey } from "@/components/Kbd";
import { useApp } from "@/lib/app-context";
import { useToast } from "@/components/Toast";
import { paletteForMemo, paletteForTag } from "@/lib/palette";

type Memo = {
  id: number;
  content: string;
  created_at: number;
  updated_at: number;
  parent_id: number | null;
  tags?: string[];
};

function fullDate(ts: number) {
  const d = new Date(ts);
  const hm = `${String(d.getHours()).padStart(2, "0")}:${String(
    d.getMinutes()
  ).padStart(2, "0")}`;
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${hm}`;
}

export default function MemoPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = Number(params.id);
  const { refresh } = useApp();
  const toast = useToast();

  const [memo, setMemo] = useState<Memo | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const r = await fetch(`/api/memos/${id}`, { cache: "no-store" });
    if (r.ok) {
      const j = await r.json();
      setMemo(j.memo);
    } else {
      setMemo(null);
    }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    setEditing(false);
    setDraft("");
    load();
  }, [load]);

  const startEdit = useCallback(() => {
    if (!memo) return;
    setDraft(memo.content);
    setEditing(true);
    requestAnimationFrame(() => {
      const ta = textareaRef.current;
      if (ta) {
        ta.focus();
        ta.setSelectionRange(ta.value.length, ta.value.length);
      }
    });
  }, [memo]);

  const cancelEdit = useCallback(() => {
    setEditing(false);
    setDraft("");
  }, []);

  const save = useCallback(async () => {
    if (!memo) return;
    const text = draft.trim();
    if (!text || saving) return;
    if (text === memo.content) {
      setEditing(false);
      return;
    }
    setSaving(true);
    try {
      const r = await fetch(`/api/memos/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text }),
      });
      if (r.ok) {
        const j = await r.json();
        setMemo(j.memo);
        setEditing(false);
        setDraft("");
        await refresh();
        toast.success("已保存");
      }
    } finally {
      setSaving(false);
    }
  }, [draft, memo, id, saving, refresh, toast]);

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      save();
    } else if (e.key === "Escape") {
      e.preventDefault();
      cancelEdit();
    }
  };

  const onCopy = useCallback(() => {
    if (!memo) return;
    navigator.clipboard.writeText(memo.content);
    toast.success("已复制");
  }, [memo, toast]);

  const onDelete = useCallback(async () => {
    if (!memo) return;
    if (!confirm("确定删除这条闪念？")) return;
    setDeleting(true);
    const snapshot = memo;
    const r = await fetch(`/api/memos/${id}`, { method: "DELETE" });
    if (r.ok) {
      await refresh();
      toast.success("已删除", {
        action: {
          label: "撤回",
          onClick: async () => {
            const r2 = await fetch("/api/memos", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ content: snapshot.content }),
            });
            if (r2.ok) {
              await refresh();
              toast.info("已恢复");
            }
          },
        },
        duration: 5000,
      });
      router.push("/");
    } else {
      setDeleting(false);
      toast.error("删除失败");
    }
  }, [id, memo, router, refresh, toast]);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-2xl px-6 min-h-screen flex items-center justify-center">
        <p className="text-sm text-zinc-400">加载中…</p>
      </div>
    );
  }

  if (!memo) {
    return (
      <div className="mx-auto w-full max-w-2xl px-6 min-h-screen flex flex-col items-center justify-center">
        <div className="text-5xl mb-3">🍃</div>
        <p className="text-sm text-zinc-500 mb-4">这条闪念已经飘走了</p>
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-xs text-candy-600 dark:text-candy-400 hover:underline"
        >
          <ArrowLeft className="w-3 h-3" />
          回首页
        </Link>
      </div>
    );
  }

  const pal = paletteForMemo(memo.id);

  return (
    <div className="mx-auto w-full max-w-2xl px-6 py-10">
      {/* 顶部导航条 */}
      <div className="mb-4 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400 hover:text-candy-600 dark:hover:text-candy-400 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          返回
        </Link>
        {!editing && (
          <div className="flex items-center gap-1">
            <button
              onClick={startEdit}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-candy-100/80 dark:hover:bg-candy-900/30 hover:text-candy-700 dark:hover:text-candy-300 transition-colors"
            >
              <Pencil className="w-3 h-3" />
              编辑
            </button>
            <button
              onClick={onCopy}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-mint-100/80 dark:hover:bg-mint-900/30 hover:text-mint-500 transition-colors"
            >
              <Copy className="w-3 h-3" />
              复制
            </button>
            <button
              onClick={onDelete}
              disabled={deleting}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg text-zinc-400 hover:text-coral-500 hover:bg-coral-50 dark:hover:bg-coral-900/30 disabled:opacity-50 transition-colors"
            >
              <Trash2 className="w-3 h-3" />
              {deleting ? "…" : "删除"}
            </button>
          </div>
        )}
      </div>

      {/* 主卡片 */}
      {editing ? (
        <div className="rounded-2xl bg-white/85 dark:bg-zinc-900/60 backdrop-blur-md border border-candy-300 dark:border-candy-700 shadow-md shadow-candy-200/30 dark:shadow-candy-900/20 animate-float-in">
          <textarea
            ref={textareaRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKey}
            rows={Math.max(8, draft.split("\n").length + 2)}
            className="w-full resize-none bg-transparent px-5 py-4 text-base leading-relaxed text-zinc-900 dark:text-zinc-100 focus:outline-none"
          />
          <div className="flex items-center justify-between px-4 py-2.5 border-t border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <Kbd>
                <CmdKey />
              </Kbd>
              <Kbd>↵</Kbd>
              <span>保存</span>
              <span className="text-zinc-300 dark:text-zinc-700">·</span>
              <Kbd>Esc</Kbd>
              <span>取消</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={cancelEdit}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <X className="w-3 h-3" />
                取消
              </button>
              <button
                onClick={save}
                disabled={!draft.trim() || saving}
                className="inline-flex items-center gap-1 px-4 py-1.5 rounded-xl bg-gradient-to-br from-candy-400 to-candy-600 text-white text-xs font-medium shadow-sm shadow-candy-300/40 disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed hover:shadow-md active:scale-95 transition-all"
              >
                <Check className="w-3 h-3" />
                {saving ? "保存中" : "保存"}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <article
          onClick={startEdit}
          className="relative rounded-2xl bg-white/85 dark:bg-zinc-900/60 backdrop-blur-md border border-zinc-200/70 dark:border-zinc-800/60 px-6 py-5 pl-7 shadow-sm cursor-text hover:shadow-md hover:bg-white dark:hover:bg-zinc-900/80 transition-all animate-float-in overflow-hidden"
          title="点击编辑"
        >
          <span
            aria-hidden
            className={`absolute left-0 top-5 bottom-5 w-[3px] rounded-r-full ${pal.bar}`}
          />
          <Markdown content={memo.content} />
          <div className="mt-5 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center gap-2 flex-wrap">
            <span className="text-[11px] text-zinc-400">
              {fullDate(memo.created_at)}
              {memo.updated_at > memo.created_at + 60_000 && " · 已编辑"}
            </span>
            {memo.tags && memo.tags.length > 0 && (
              <div className="flex gap-1 flex-wrap ml-auto">
                {memo.tags.map((t) => {
                  const tp = paletteForTag(t);
                  return (
                    <Link
                      key={t}
                      href={`/?tag=${encodeURIComponent(t)}`}
                      onClick={(e) => e.stopPropagation()}
                      className={`text-[11px] px-1.5 py-0.5 rounded-md ${tp.bg} ${tp.text} font-medium hover:scale-105 transition-transform inline-flex items-center gap-0.5`}
                    >
                      <Hash className="w-2.5 h-2.5" />
                      {t}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </article>
      )}

      {/* 底部提示 */}
      {!editing && (
        <p className="mt-4 text-center text-[11px] text-zinc-400">
          点击正文进入编辑 · 右侧可以和 AI 一起脑暴这条闪念
        </p>
      )}
    </div>
  );
}
