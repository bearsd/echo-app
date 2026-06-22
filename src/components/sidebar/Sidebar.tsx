"use client";

import { SidebarLogo } from "./SidebarLogo";
import { SidebarSearch } from "./SidebarSearch";
import { SidebarNav } from "./SidebarNav";
import { StatsBar } from "./StatsBar";
import { MemoList } from "./MemoList";
import { SidebarFooter } from "./SidebarFooter";

export function Sidebar() {
  return (
    <aside className="relative w-[360px] shrink-0 h-screen p-3">
      {/* 整体一张大卡片 */}
      <div className="relative h-full rounded-2xl bg-white/70 dark:bg-zinc-900/55 backdrop-blur-xl border border-white/60 dark:border-zinc-800/60 shadow-sm shadow-zinc-900/5 overflow-hidden flex flex-col">
        {/* 顶部糖果横条 */}
        <div
          aria-hidden
          className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-candy-400 via-coral-400 to-lemon-400"
        />
        {/* 装饰光斑 */}
        <div
          aria-hidden
          className="absolute -top-10 -left-10 w-32 h-32 rounded-full bg-candy-300/25 blur-2xl pointer-events-none"
        />
        <div
          aria-hidden
          className="absolute top-1/3 -right-12 w-28 h-28 rounded-full bg-mint-300/20 blur-2xl pointer-events-none"
        />
        <div
          aria-hidden
          className="absolute bottom-20 -left-8 w-24 h-24 rounded-full bg-lemon-300/20 blur-2xl pointer-events-none"
        />

        <div className="relative flex flex-col h-full">
          <div className="pt-3 pb-2">
            <SidebarLogo />
            <SidebarSearch />
          </div>
          {/* 分隔线 */}
          <Divider />
          <SidebarNav />
          <Divider />
          <StatsBar />
          <Divider />
          {/* MemoList 占满剩余高度 */}
          <div className="flex-1 min-h-0 flex flex-col">
            <MemoList />
          </div>
          <Divider />
          <SidebarFooter />
        </div>
      </div>
    </aside>
  );
}

function Divider() {
  return (
    <div className="px-4 my-1">
      <div className="h-px bg-gradient-to-r from-transparent via-zinc-200/80 to-transparent dark:via-zinc-800/60" />
    </div>
  );
}
