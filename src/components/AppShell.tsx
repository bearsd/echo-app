"use client";

import { ReactNode, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Sidebar } from "./sidebar/Sidebar";
import { AIPanel } from "./AIPanel";

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileNav, setMobileNav] = useState(false);
  const pathname = usePathname();

  const memoMatch = pathname?.match(/^\/memo\/(\d+)/);
  const memoId = memoMatch ? Number(memoMatch[1]) : undefined;

  return (
    <div className="relative flex min-h-screen overflow-x-hidden">
      {/* 报纸色底 - 像旧明信片的米黄 */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 bg-[#fdf6e3] dark:bg-[#1a1814]"
      />
      {/* 上层柔光 - 天空蓝 + 阳光黄 + 草绿 渐变 */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 bg-gradient-to-br from-sky-soft-100/40 via-transparent to-mint-100/30 dark:from-sky-soft-500/5 dark:via-transparent dark:to-mint-500/5"
      />

      {/* 飘云 1 - 右上 阳光斑 */}
      <div
        aria-hidden
        className="pointer-events-none fixed -z-10 top-[-8%] right-[-5%] w-[460px] h-[460px] rounded-full bg-candy-300/30 dark:bg-candy-500/8 blur-3xl animate-drift"
      />
      {/* 飘云 2 - 左下 天空斑 */}
      <div
        aria-hidden
        className="pointer-events-none fixed -z-10 bottom-[-15%] left-[15%] w-[520px] h-[520px] rounded-full bg-sky-soft-300/25 dark:bg-sky-soft-500/8 blur-3xl"
        style={{ animation: "drift 24s ease-in-out infinite reverse" }}
      />
      {/* 飘云 3 - 左中 草地斑 */}
      <div
        aria-hidden
        className="pointer-events-none fixed -z-10 top-[40%] left-[-10%] w-[360px] h-[360px] rounded-full bg-mint-300/25 dark:bg-mint-500/8 blur-3xl"
        style={{ animation: "drift 30s ease-in-out infinite" }}
      />
      {/* 飘云 4 - 右下 麦穗斑 */}
      <div
        aria-hidden
        className="pointer-events-none fixed -z-10 bottom-[10%] right-[5%] w-[280px] h-[280px] rounded-full bg-lemon-300/25 dark:bg-lemon-500/8 blur-3xl"
        style={{ animation: "drift 26s ease-in-out infinite reverse" }}
      />

      {/* 桌面 Sidebar */}
      <div className="hidden md:block self-start sticky top-0 h-screen">
        <Sidebar />
      </div>

      {/* 移动端 Sidebar 抽屉 */}
      {mobileNav && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/30 backdrop-blur-sm"
          onClick={() => setMobileNav(false)}
        >
          <div
            className="absolute left-0 top-0 bottom-0 w-64"
            onClick={(e) => e.stopPropagation()}
          >
            <Sidebar />
          </div>
        </div>
      )}

      <main className="flex-1 min-w-0 flex flex-col">
        <div className="md:hidden flex items-center gap-2 px-3 py-2 border-b border-zinc-200/60 dark:border-zinc-800/60 bg-white/60 dark:bg-zinc-900/60 backdrop-blur-md">
          <button
            onClick={() => setMobileNav(true)}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-candy-100 dark:hover:bg-candy-900/30"
            aria-label="打开导航"
          >
            <Menu className="w-4 h-4" />
          </button>
          <span className="text-sm font-medium">闪念空间</span>
        </div>
        {children}
      </main>

      <div className="hidden lg:block self-start sticky top-0 h-screen">
        <AIPanel memoId={memoId} />
      </div>
    </div>
  );
}
