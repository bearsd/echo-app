import { NextRequest, NextResponse } from "next/server";
import { getDb, syncMemoTags, getTagsForMemo, type Memo } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: idStr } = await params;
  const id = Number(idStr);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "bad id" }, { status: 400 });
  const db = getDb();
  const memo = db
    .prepare("SELECT id, content, created_at, updated_at, parent_id FROM memos WHERE id = ?")
    .get(id) as Memo | undefined;
  if (!memo) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({ memo: { ...memo, tags: getTagsForMemo(db, id) } });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: idStr } = await params;
  const id = Number(idStr);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "bad id" }, { status: 400 });
  const body = await req.json().catch(() => null);
  const content = typeof body?.content === "string" ? body.content.trim() : "";
  if (!content) return NextResponse.json({ error: "content required" }, { status: 400 });
  const db = getDb();
  const now = Date.now();

  let changed = 0;
  const tx = db.transaction(() => {
    const r = db
      .prepare("UPDATE memos SET content = ?, updated_at = ? WHERE id = ?")
      .run(content, now, id);
    changed = r.changes;
    if (changed > 0) syncMemoTags(db, id, content);
  });
  tx();

  if (changed === 0) return NextResponse.json({ error: "not found" }, { status: 404 });
  const memo = db
    .prepare("SELECT id, content, created_at, updated_at, parent_id FROM memos WHERE id = ?")
    .get(id) as Memo;
  return NextResponse.json({ memo: { ...memo, tags: getTagsForMemo(db, id) } });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: idStr } = await params;
  const id = Number(idStr);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "bad id" }, { status: 400 });
  const db = getDb();
  db.prepare("DELETE FROM memos WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
