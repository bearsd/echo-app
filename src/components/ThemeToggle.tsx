"use client";

import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
    setMounted(true);
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    const html = document.documentElement;
    if (next) html.classList.add("dark");
    else html.classList.remove("dark");
    try {
      localStorage.setItem("flash-theme", next ? "dark" : "light");
    } catch {}
  };

  if (!mounted) return <div className="w-8 h-8" aria-hidden />;
  return (
    <button
      onClick={toggle}
      aria-label="切换主题"
      title={dark ? "切到浅色" : "切到深色"}
      className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-500 dark:text-zinc-400 hover:text-candy-600 dark:hover:text-candy-400 hover:bg-candy-50 dark:hover:bg-candy-900/30 active:scale-90 transition-all"
    >
      {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
    </button>
  );
}
