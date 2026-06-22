"use client";

import Link from "next/link";
import { InspirationLogo } from "@/components/InspirationLogo";

export function SidebarLogo() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2 px-3 py-2 group"
    >
      <div className="w-9 h-9 shrink-0 group-hover:scale-110 group-active:scale-95 transition-transform">
        <InspirationLogo size={36} />
      </div>
      <div className="flex flex-col">
        <span className="text-[16px] font-handwritten text-zinc-900 dark:text-zinc-100 leading-tight">
          闪念空间
        </span>
        <span className="text-[10px] text-zinc-400 leading-tight">
          捕捉一闪而过的灵感
        </span>
      </div>
    </Link>
  );
}
