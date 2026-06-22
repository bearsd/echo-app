"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, MessageCircle, Sparkles } from "lucide-react";
import { ComponentType } from "react";

type LucideIcon = ComponentType<{ className?: string }>;

const ITEMS: { href: string; label: string; Icon: LucideIcon }[] = [
  { href: "/", label: "主页", Icon: Home },
  { href: "/ask", label: "问我的笔记", Icon: MessageCircle },
  { href: "/echo", label: "回响", Icon: Sparkles },
];

export function SidebarNav() {
  const pathname = usePathname();
  return (
    <nav className="px-2 py-2 space-y-0.5">
      <div className="px-3 pb-1 text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
        导航
      </div>
      {ITEMS.map(({ href, label, Icon }) => {
        const active =
          href === "/"
            ? pathname === "/" || pathname.startsWith("/memo")
            : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={
              "flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm transition-all group " +
              (active
                ? "bg-gradient-to-br from-candy-200/80 to-candy-300/60 dark:from-candy-800/40 dark:to-candy-700/30 text-candy-700 dark:text-candy-200 font-semibold shadow-sm shadow-candy-300/30"
                : "text-zinc-700 dark:text-zinc-300 hover:bg-white/70 dark:hover:bg-zinc-800/50 hover:translate-x-0.5")
            }
          >
            <Icon
              className={
                "w-4 h-4 shrink-0 " +
                (active
                  ? "text-candy-600 dark:text-candy-300"
                  : "text-zinc-500 dark:text-zinc-400 group-hover:text-candy-500 dark:group-hover:text-candy-400")
              }
            />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
