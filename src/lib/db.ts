import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import { extractTags } from "./tags";

const DATA_DIR = path.join(process.cwd(), "data");
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const DB_PATH = path.join(DATA_DIR, "flash-space.db");

declare global {
  // eslint-disable-next-line no-var
  var __db: Database.Database | undefined;
}

function init(db: Database.Database) {
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS memos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      embedding BLOB,
      parent_id INTEGER REFERENCES memos(id) ON DELETE SET NULL
    );
    CREATE INDEX IF NOT EXISTS idx_memos_created_at ON memos(created_at DESC);

    CREATE TABLE IF NOT EXISTS conversations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      memo_id INTEGER NOT NULL REFERENCES memos(id) ON DELETE CASCADE,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_conv_memo ON conversations(memo_id, created_at);

    CREATE TABLE IF NOT EXISTS app_meta (
      key TEXT PRIMARY KEY,
      value TEXT
    );

    CREATE TABLE IF NOT EXISTS tags (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE COLLATE NOCASE
    );

    CREATE TABLE IF NOT EXISTS memo_tags (
      memo_id INTEGER NOT NULL REFERENCES memos(id) ON DELETE CASCADE,
      tag_id INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
      PRIMARY KEY (memo_id, tag_id)
    );
    CREATE INDEX IF NOT EXISTS idx_memo_tags_tag ON memo_tags(tag_id);
  `);

  // 一次性迁移：早期版本可能用 unicode61 tokenizer 建过 memos_fts，迁到 trigram
  const FTS_VERSION = "trigram-v1";
  const cur = db
    .prepare("SELECT value FROM app_meta WHERE key = 'fts_version'")
    .get() as { value: string } | undefined;
  if (cur?.value !== FTS_VERSION) {
    db.exec(`
      DROP TRIGGER IF EXISTS memos_ai;
      DROP TRIGGER IF EXISTS memos_ad;
      DROP TRIGGER IF EXISTS memos_au;
      DROP TABLE IF EXISTS memos_fts;
    `);
    db.prepare(
      "INSERT OR REPLACE INTO app_meta(key, value) VALUES ('fts_version', ?)"
    ).run(FTS_VERSION);
  }

  db.exec(`
    CREATE VIRTUAL TABLE IF NOT EXISTS memos_fts USING fts5(
      content,
      content='memos',
      content_rowid='id',
      tokenize='trigram'
    );

    CREATE TRIGGER IF NOT EXISTS memos_ai AFTER INSERT ON memos BEGIN
      INSERT INTO memos_fts(rowid, content) VALUES (new.id, new.content);
    END;
    CREATE TRIGGER IF NOT EXISTS memos_ad AFTER DELETE ON memos BEGIN
      INSERT INTO memos_fts(memos_fts, rowid, content) VALUES('delete', old.id, old.content);
    END;
    CREATE TRIGGER IF NOT EXISTS memos_au AFTER UPDATE ON memos BEGIN
      INSERT INTO memos_fts(memos_fts, rowid, content) VALUES('delete', old.id, old.content);
      INSERT INTO memos_fts(rowid, content) VALUES (new.id, new.content);
    END;
  `);

  const ftsCount = db.prepare("SELECT count(*) as c FROM memos_fts").get() as { c: number };
  const memosCount = db.prepare("SELECT count(*) as c FROM memos").get() as { c: number };
  if (ftsCount.c < memosCount.c) {
    db.exec(`INSERT INTO memos_fts(memos_fts) VALUES('rebuild');`);
  }

  // 一次性回填：已有 memos 但没建过 tag 索引
  const TAGS_VERSION = "v1";
  const tagsVer = db
    .prepare("SELECT value FROM app_meta WHERE key = 'tags_version'")
    .get() as { value: string } | undefined;
  if (tagsVer?.value !== TAGS_VERSION) {
    const rows = db
      .prepare("SELECT id, content FROM memos")
      .all() as { id: number; content: string }[];
    const reIndex = db.transaction(() => {
      for (const r of rows) syncMemoTags(db, r.id, r.content);
      db.prepare(
        "INSERT OR REPLACE INTO app_meta(key, value) VALUES ('tags_version', ?)"
      ).run(TAGS_VERSION);
    });
    reIndex();
  }
}

export function getDb(): Database.Database {
  if (!global.__db) {
    const db = new Database(DB_PATH);
    init(db);
    global.__db = db;
  }
  return global.__db;
}

export type Memo = {
  id: number;
  content: string;
  created_at: number;
  updated_at: number;
  parent_id: number | null;
};

/**
 * 把一条 memo 的标签同步到 tags / memo_tags 两张表。
 * 调用方需保证已在事务里。
 */
export function syncMemoTags(
  db: Database.Database,
  memoId: number,
  content: string
) {
  const tags = extractTags(content);
  db.prepare("DELETE FROM memo_tags WHERE memo_id = ?").run(memoId);
  if (!tags.length) return;
  const insertTag = db.prepare(
    "INSERT OR IGNORE INTO tags(name) VALUES (?)"
  );
  const findTag = db.prepare(
    "SELECT id FROM tags WHERE name = ? COLLATE NOCASE"
  );
  const linkTag = db.prepare(
    "INSERT OR IGNORE INTO memo_tags(memo_id, tag_id) VALUES (?, ?)"
  );
  for (const name of tags) {
    insertTag.run(name);
    const row = findTag.get(name) as { id: number } | undefined;
    if (row) linkTag.run(memoId, row.id);
  }
}

export function getTagsForMemo(
  db: Database.Database,
  memoId: number
): string[] {
  const rows = db
    .prepare(
      `SELECT t.name FROM memo_tags mt
       JOIN tags t ON t.id = mt.tag_id
       WHERE mt.memo_id = ?
       ORDER BY t.name`
    )
    .all(memoId) as { name: string }[];
  return rows.map((r) => r.name);
}

export function listTagCounts(
  db: Database.Database
): { name: string; count: number }[] {
  return db
    .prepare(
      `SELECT t.name as name, COUNT(mt.memo_id) as count
       FROM tags t
       LEFT JOIN memo_tags mt ON mt.tag_id = t.id
       GROUP BY t.id
       HAVING count > 0
       ORDER BY count DESC, t.name ASC`
    )
    .all() as { name: string; count: number }[];
}

/**
 * 用户输入转 FTS5 (trigram tokenizer) 查询。
 * trigram 要求每个 token ≥ 3 字符，否则匹配不到。短于 3 字的 token 调用方应改走 LIKE。
 */
export function toFtsQuery(input: string): string | null {
  const tokens = input
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => t.replace(/["*()]/g, ""));
  if (!tokens.length) return null;
  // 任意 token 短于 3 字 → 不能用 FTS
  if (tokens.some((t) => Array.from(t).length < 3)) return null;
  return tokens.map((t) => `"${t}"`).join(" AND ");
}
