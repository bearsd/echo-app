import { NextRequest, NextResponse } from "next/server";
import {
  getDb,
  toFtsQuery,
  syncMemoTags,
  getTagsForMemo,
  type Memo,
} from "@/lib/db";

type MemoWithTags = Memo & { tags: string[] };

function withTags(db: ReturnType<typeof getDb>, memos: Memo[]): MemoWithTags[] {
  if (!memos.length) return [];
  const ids = memos.map((m) => m.id);
  const placeholders = ids.map(() => "?").join(",");
  const rows = db
    .prepare(
      `SELECT mt.memo_id as memo_id, t.name as name
       FROM memo_tags mt JOIN tags t ON t.id = mt.tag_id
       WHERE mt.memo_id IN (${placeholders})
       ORDER BY t.name`
    )
    .all(...ids) as { memo_id: number; name: string }[];
  const tagMap = new Map<number, string[]>();
  for (const r of rows) {
    if (!tagMap.has(r.memo_id)) tagMap.set(r.memo_id, []);
    tagMap.get(r.memo_id)!.push(r.name);
  }
  return memos.map((m) => ({ ...m, tags: tagMap.get(m.id) ?? [] }));
}

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const q = params.get("q")?.trim() ?? "";
  const tag = params.get("tag")?.trim() ?? "";
  const db = getDb();

  // 按标签筛选
  if (tag) {
    const rows = db
      .prepare(
        `SELECT m.id, m.content, m.created_at, m.updated_at, m.parent_id
         FROM memos m
         JOIN memo_tags mt ON mt.memo_id = m.id
         JOIN tags t ON t.id = mt.tag_id
         WHERE t.name = ? COLLATE NOCASE
         ORDER BY m.created_at DESC
         LIMIT 500`
      )
      .all(tag) as Memo[];
    return NextResponse.json({ memos: withTags(db, rows) });
  }

  // 关键词搜索
  if (q) {
    const ftsQuery = toFtsQuery(q);
    try {
      let rows: Memo[];
      if (ftsQuery) {
        rows = db
          .prepare(
            `SELECT m.id, m.content, m.created_at, m.updated_at, m.parent_id
             FROM memos_fts f
             JOIN memos m ON m.id = f.rowid
             WHERE memos_fts MATCH ?
             ORDER BY m.created_at DESC
             LIMIT 500`
          )
          .all(ftsQuery) as Memo[];
      } else {
        const like = "%" + q.replace(/[%_]/g, (c) => "\\" + c) + "%";
        rows = db
          .prepare(
            `SELECT id, content, created_at, updated_at, parent_id
             FROM memos
             WHERE content LIKE ? ESCAPE '\\'
             ORDER BY created_at DESC
             LIMIT 500`
          )
          .all(like) as Memo[];
      }
      return NextResponse.json({ memos: withTags(db, rows) });
    } catch {
      return NextResponse.json({ memos: [] });
    }
  }

  const rows = db
    .prepare(
      "SELECT id, content, created_at, updated_at, parent_id FROM memos ORDER BY created_at DESC"
    )
    .all() as Memo[];
  return NextResponse.json({ memos: withTags(db, rows) });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const content = typeof body?.content === "string" ? body.content.trim() : "";
  if (!content) {
    return NextResponse.json({ error: "content required" }, { status: 400 });
  }
  const parentId = typeof body?.parent_id === "number" ? body.parent_id : null;
  const now = Date.now();
  const db = getDb();

  let memoId = 0;
  const tx = db.transaction(() => {
    const r = db
      .prepare(
        "INSERT INTO memos (content, created_at, updated_at, parent_id) VALUES (?, ?, ?, ?)"
      )
      .run(content, now, now, parentId);
    memoId = Number(r.lastInsertRowid);
    syncMemoTags(db, memoId, content);
  });
  tx();

  const memo = db
    .prepare("SELECT id, content, created_at, updated_at, parent_id FROM memos WHERE id = ?")
    .get(memoId) as Memo;
  return NextResponse.json({ memo: { ...memo, tags: getTagsForMemo(db, memoId) } });
}
