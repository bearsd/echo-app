import { NextResponse } from "next/server";
import { getDb, type Memo } from "@/lib/db";

export async function GET() {
  const db = getDb();
  const memos = db
    .prepare(
      "SELECT id, content, created_at, updated_at, parent_id FROM memos ORDER BY created_at ASC"
    )
    .all() as Memo[];
  const payload = {
    app: "flash-space",
    version: 1,
    exported_at: Date.now(),
    count: memos.length,
    memos,
  };
  const filename = `flash-space-${new Date()
    .toISOString()
    .slice(0, 10)}.json`;
  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
