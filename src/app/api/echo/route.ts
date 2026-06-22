import { NextRequest, NextResponse } from "next/server";
import { getDb, type Memo } from "@/lib/db";

const RANGES = [
  { days: 7, label: "一周前" },
  { days: 30, label: "一个月前" },
  { days: 90, label: "三个月前" },
  { days: 180, label: "半年前" },
  { days: 365, label: "一年前" },
];

export async function GET(req: NextRequest) {
  const seed = Number(req.nextUrl.searchParams.get("seed") ?? Date.now());
  const db = getDb();
  const now = Date.now();

  // 尝试每个时间窗（±3 天容差），选有数据的最久那个
  const candidates: { memo: Memo; label: string }[] = [];
  for (const r of RANGES) {
    const center = now - r.days * 86_400_000;
    const half = 3 * 86_400_000;
    const rows = db
      .prepare(
        `SELECT id, content, created_at, updated_at, parent_id
         FROM memos
         WHERE created_at BETWEEN ? AND ?
         ORDER BY created_at DESC`
      )
      .all(center - half, center + half) as Memo[];
    if (rows.length) {
      const pick = rows[Math.abs(seed) % rows.length];
      candidates.push({ memo: pick, label: r.label });
    }
  }

  if (!candidates.length) return NextResponse.json({ memo: null });
  // 优先抽更久远的那一个
  const winner = candidates[candidates.length - 1];
  const daysAgo = Math.round((now - winner.memo.created_at) / 86_400_000);
  return NextResponse.json({
    memo: winner.memo,
    label: winner.label,
    days_ago: daysAgo,
  });
}
