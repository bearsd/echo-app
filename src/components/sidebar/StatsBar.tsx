"use client";

import { useEffect, useState } from "react";
import { Flame } from "lucide-react";
import { useApp } from "@/lib/app-context";

type Stats = {
  today: number;
  week: number;
  month: number;
  total: number;
  streak: number;
};

export function StatsBar() {
  const { tagsBump } = useApp();
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    fetch("/api/stats", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: Stats) =>
        setStats({
          today: d.today,
          week: d.week,
          month: d.month,
          total: d.total,
          streak: d.streak,
        })
      )
      .catch(() => {});
  }, [tagsBump]);

  if (!stats) return null;

  return (
    <div className="px-3 py-1 flex items-center justify-between text-[11px]">
      <div className="flex items-center gap-2.5">
        <Stat label="今" value={stats.today} color="text-candy-600 dark:text-candy-300" />
        <span className="text-zinc-300 dark:text-zinc-700">·</span>
        <Stat label="周" value={stats.week} color="text-mint-500 dark:text-mint-300" />
        <span className="text-zinc-300 dark:text-zinc-700">·</span>
        <Stat label="月" value={stats.month} color="text-lemon-500 dark:text-lemon-300" />
      </div>
      {stats.streak > 1 && (
        <span className="inline-flex items-center gap-0.5 text-coral-500 dark:text-coral-300 font-medium">
          <Flame className="w-3 h-3" />
          {stats.streak}
        </span>
      )}
    </div>
  );
}

function Stat({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <span className="flex items-baseline gap-0.5">
      <span className={`font-semibold ${color}`}>{value}</span>
      <span className="text-zinc-400">{label}</span>
    </span>
  );
}
