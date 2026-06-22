import { NextRequest, NextResponse } from "next/server";
import { getDb, syncMemoTags } from "@/lib/db";

type IncomingMemo = {
  content?: unknown;
  created_at?: unknown;
  updated_at?: unknown;
  parent_id?: unknown;
};

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const incoming: IncomingMemo[] = Array.isArray(body?.memos)
    ? body.memos
    : Array.isArray(body)
    ? body
    : [];
  if (!incoming.length) {
    return NextResponse.json({ error: "no memos in payload" }, { status: 400 });
  }
  const mode: "merge" | "replace" =
    body?.mode === "replace" ? "replace" : "merge";

  const db = getDb();
  const now = Date.now();
  let imported = 0;
  let skipped = 0;

  const insert = db.prepare(
    "INSERT INTO memos (content, created_at, updated_at, parent_id) VALUES (?, ?, ?, ?)"
  );

  const tx = db.transaction(() => {
    if (mode === "replace") {
      db.exec("DELETE FROM memos; DELETE FROM tags; DELETE FROM memo_tags;");
    }
    for (const m of incoming) {
      const content = typeof m.content === "string" ? m.content.trim() : "";
      if (!content) {
        skipped++;
        continue;
      }
      const createdAt =
        typeof m.created_at === "number" && m.created_at > 0
          ? m.created_at
          : now;
      const updatedAt =
        typeof m.updated_at === "number" && m.updated_at > 0
          ? m.updated_at
          : createdAt;
      const parentId =
        typeof m.parent_id === "number" && Number.isInteger(m.parent_id)
          ? m.parent_id
          : null;
      const r = insert.run(content, createdAt, updatedAt, parentId);
      syncMemoTags(db, Number(r.lastInsertRowid), content);
      imported++;
    }
  });
  tx();

  return NextResponse.json({ imported, skipped, mode });
}
