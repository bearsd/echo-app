"use client";

import { useRef, useState } from "react";
import { Download, Upload } from "lucide-react";
import { useApp } from "@/lib/app-context";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useToast } from "@/components/Toast";

export function SidebarFooter() {
  const { refresh } = useApp();
  const toast = useToast();
  const [importing, setImporting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const onImport = async (file: File) => {
    setImporting(true);
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      const r = await fetch("/api/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const j = await r.json();
      if (r.ok) {
        toast.success(`已导入 ${j.imported} 条闪念`, {
          description: j.skipped ? `跳过 ${j.skipped} 条` : undefined,
        });
        await refresh();
      } else {
        toast.error("导入失败", { description: j.error ?? "未知错误" });
      }
    } catch (e) {
      toast.error("导入失败", { description: (e as Error).message });
    } finally {
      setImporting(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="px-3 py-1.5">
      <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
        <div className="flex gap-1">
          <a
            href="/api/export"
            download
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-mint-100 dark:hover:bg-mint-900/30 hover:text-mint-500 dark:hover:text-mint-300 transition-colors"
            title="导出 JSON 备份"
          >
            <Download className="w-3.5 h-3.5" />
            <span>导出</span>
          </a>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={importing}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-lemon-100 dark:hover:bg-lemon-900/30 hover:text-amber-600 dark:hover:text-lemon-300 transition-colors disabled:opacity-50"
            title="导入 JSON 备份"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{importing ? "导入…" : "导入"}</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onImport(f);
            }}
          />
        </div>
        <ThemeToggle />
      </div>
    </div>
  );
}
