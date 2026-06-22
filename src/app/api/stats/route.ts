import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  const db = getDb();
  const now = new Date();
  now.setHours(23, 59, 59, 999);
  const todayEnd = now.getTime();

  // 取最近 12 周（84 天）的数据，按天聚合
  const days = 84;
  const startDay = new Date(now);
  startDay.setDate(startDay.getDate() - (days - 1));
  startDay.setHours(0, 0, 0, 0);
  const startMs = startDay.getTime();

  const rows = db
    .prepare(
      `SELECT created_at FROM memos WHERE created_at >= ?`
    )
    .all(startMs) as { created_at: number }[];

  // 按天 key 聚合
  const counts = new Map<string, number>();
  for (const r of rows) {
    const d = new Date(r.created_at);
    const key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  // 产出 days 个连续天
  const daily: { date: string; count: number; ts: number }[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(startDay);
    d.setDate(startDay.getDate() + i);
    const key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    daily.push({
      date: key,
      count: counts.get(key) ?? 0,
      ts: d.getTime(),
    });
  }

  // 今天 / 本周 / 本月
  const today = daily[daily.length - 1].count;

  const weekStart = new Date(now);
  weekStart.setDate(weekStart.getDate() - 6);
  weekStart.setHours(0, 0, 0, 0);
  const weekStartMs = weekStart.getTime();
  const week = rows.filter((r) => r.created_at >= weekStartMs).length;

  const monthStart = new Date(now);
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);
  const monthStartMs = monthStart.getTime();
  const monthRows = db
    .prepare(`SELECT count(*) c FROM memos WHERE created_at >= ?`)
    .get(monthStartMs) as { c: number };

  const totalRow = db
    .prepare(`SELECT count(*) c FROM memos`)
    .get() as { c: number };

  // 连续记录天数：从今天往回数，遇到 0 就停
  let streak = 0;
  for (let i = daily.length - 1; i >= 0; i--) {
    if (daily[i].count > 0) streak++;
    else break;
  }

  return NextResponse.json({
    daily,
    today,
    week,
    month: monthRows.c,
    total: totalRow.c,
    streak,
    todayEnd,
  });
}
