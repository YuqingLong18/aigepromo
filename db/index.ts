import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

export type VoiceSubmission = { id: number; name: string; choice: string; comment: string; createdAt: string };
export type RankingSubmission = { id: number; name: string; scores: string; ranking: string; comment: string; createdAt: string };
export type DurationSubmission = {
  id: number; name: string;
  promoMin: number; promoMax: number;
  autonomyMin: number; autonomyMax: number;
  courseMin: number; courseMax: number;
  comment: string; createdAt: string;
};

const schema = `
  CREATE TABLE IF NOT EXISTS submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, choice TEXT NOT NULL,
    comment TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS course_rankings (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, scores TEXT NOT NULL,
    ranking TEXT NOT NULL, comment TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS autonomy_rankings (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, scores TEXT NOT NULL,
    ranking TEXT NOT NULL, comment TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS promo_rankings (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, scores TEXT NOT NULL,
    ranking TEXT NOT NULL, comment TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS duration_preferences (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL,
    promo_min REAL NOT NULL, promo_max REAL NOT NULL,
    autonomy_min REAL NOT NULL, autonomy_max REAL NOT NULL,
    course_min REAL NOT NULL, course_max REAL NOT NULL,
    comment TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS demo_feedback (
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, video_id TEXT NOT NULL, created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS demo_feedback_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    feedback_id INTEGER NOT NULL REFERENCES demo_feedback(id) ON DELETE CASCADE,
    position INTEGER NOT NULL, time_sec INTEGER NOT NULL, suggestion TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS demo_feedback_video ON demo_feedback(video_id, created_at);
  CREATE INDEX IF NOT EXISTS demo_feedback_items_parent ON demo_feedback_items(feedback_id, position);
`;

// columns added after the first 课程展示 round; existing databases get them on first use
const addedColumns: Array<[table: string, column: string, type: string]> = [
  ["demo_feedback", "verdict", "TEXT NOT NULL DEFAULT ''"],
  ["demo_feedback", "comment", "TEXT NOT NULL DEFAULT ''"],
  ["demo_feedback", "video_version", "TEXT NOT NULL DEFAULT ''"],
  ["demo_feedback_items", "category", "TEXT NOT NULL DEFAULT ''"],
];

const globalForDb = globalThis as typeof globalThis & { aigeDb?: DatabaseSync };

export function getDb() {
  if (globalForDb.aigeDb) return globalForDb.aigeDb;
  const databasePath = path.resolve(/* turbopackIgnore: true */ process.env.DATABASE_PATH || "data/aigepromo.sqlite");
  fs.mkdirSync(path.dirname(databasePath), { recursive: true });
  const db = new DatabaseSync(databasePath);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON;");
  db.exec(schema);
  for (const [table, column, type] of addedColumns) {
    const columns = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>;
    if (!columns.some((c) => c.name === column)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
  }
  globalForDb.aigeDb = db;
  return db;
}

const now = () => Math.floor(Date.now() / 1000);

// 课程展示: one submission per reviewer per lesson: an overall verdict, an optional comment and any number of timed suggestions
export type DemoFeedbackItem = { timeSec: number; category: string; suggestion: string };
export type DemoFeedback = { id: number; name: string; videoId: string; verdict: string; comment: string; videoVersion: string; items: DemoFeedbackItem[]; createdAt: string };

export function insertDemoFeedback(input: { name: string; videoId: string; verdict: string; comment: string; videoVersion: string; items: DemoFeedbackItem[] }) {
  const db = getDb();
  db.exec("BEGIN");
  try {
    const { lastInsertRowid } = db.prepare("INSERT INTO demo_feedback (name, video_id, verdict, comment, video_version, created_at) VALUES (?, ?, ?, ?, ?, ?)")
      .run(input.name, input.videoId, input.verdict, input.comment, input.videoVersion, now());
    const item = db.prepare("INSERT INTO demo_feedback_items (feedback_id, position, time_sec, category, suggestion) VALUES (?, ?, ?, ?, ?)");
    input.items.forEach((it, i) => item.run(lastInsertRowid, i, it.timeSec, it.category, it.suggestion));
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function listDemoFeedback(limit = 5000): DemoFeedback[] {
  const db = getDb();
  const rows = db.prepare("SELECT id, name, video_id, verdict, comment, video_version, created_at FROM demo_feedback ORDER BY created_at DESC, id DESC LIMIT ?").all(limit) as Array<Record<string, unknown>>;
  const items = db.prepare("SELECT feedback_id, time_sec, category, suggestion FROM demo_feedback_items ORDER BY feedback_id, position").all() as Array<Record<string, unknown>>;
  const byParent = new Map<number, DemoFeedbackItem[]>();
  for (const it of items) {
    const key = Number(it.feedback_id);
    if (!byParent.has(key)) byParent.set(key, []);
    byParent.get(key)!.push({ timeSec: Number(it.time_sec), category: String(it.category), suggestion: String(it.suggestion) });
  }
  return rows.map((row) => ({
    id: Number(row.id), name: String(row.name), videoId: String(row.video_id), verdict: String(row.verdict), comment: String(row.comment),
    videoVersion: String(row.video_version), items: byParent.get(Number(row.id)) ?? [], createdAt: new Date(Number(row.created_at) * 1000).toISOString(),
  }));
}

// how many times this reviewer has sent feedback on each lesson, for the ✓ marks in the lesson list
export function demoFeedbackCounts(name: string): Record<string, number> {
  const rows = getDb().prepare("SELECT video_id, COUNT(*) AS n FROM demo_feedback WHERE name = ? GROUP BY video_id").all(name) as Array<Record<string, unknown>>;
  return Object.fromEntries(rows.map((r) => [String(r.video_id), Number(r.n)]));
}

export function insertVoiceSubmission(input: Omit<VoiceSubmission, "id" | "createdAt">) {
  getDb().prepare("INSERT INTO submissions (name, choice, comment, created_at) VALUES (?, ?, ?, ?)")
    .run(input.name, input.choice, input.comment, now());
}

export function insertRankingSubmission(table: "course_rankings" | "autonomy_rankings" | "promo_rankings", input: Omit<RankingSubmission, "id" | "createdAt">) {
  getDb().prepare(`INSERT INTO ${table} (name, scores, ranking, comment, created_at) VALUES (?, ?, ?, ?, ?)`)
    .run(input.name, input.scores, input.ranking, input.comment, now());
}

export function listVoiceSubmissions(limit = 500): VoiceSubmission[] {
  const rows = getDb().prepare("SELECT id, name, choice, comment, created_at FROM submissions ORDER BY created_at DESC, id DESC LIMIT ?").all(limit) as Array<Record<string, unknown>>;
  return rows.map((row) => ({ id: Number(row.id), name: String(row.name), choice: String(row.choice), comment: String(row.comment), createdAt: new Date(Number(row.created_at) * 1000).toISOString() }));
}

export function listRankingSubmissions(table: "course_rankings" | "autonomy_rankings" | "promo_rankings", limit = 500): RankingSubmission[] {
  const rows = getDb().prepare(`SELECT id, name, scores, ranking, comment, created_at FROM ${table} ORDER BY created_at DESC, id DESC LIMIT ?`).all(limit) as Array<Record<string, unknown>>;
  return rows.map((row) => ({ id: Number(row.id), name: String(row.name), scores: String(row.scores), ranking: String(row.ranking), comment: String(row.comment), createdAt: new Date(Number(row.created_at) * 1000).toISOString() }));
}

export function insertDurationSubmission(input: Omit<DurationSubmission, "id" | "createdAt">) {
  getDb().prepare(
    "INSERT INTO duration_preferences (name, promo_min, promo_max, autonomy_min, autonomy_max, course_min, course_max, comment, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
  ).run(input.name, input.promoMin, input.promoMax, input.autonomyMin, input.autonomyMax, input.courseMin, input.courseMax, input.comment, now());
}

export function listDurationSubmissions(limit = 500): DurationSubmission[] {
  const rows = getDb().prepare(
    "SELECT id, name, promo_min, promo_max, autonomy_min, autonomy_max, course_min, course_max, comment, created_at FROM duration_preferences ORDER BY created_at DESC, id DESC LIMIT ?"
  ).all(limit) as Array<Record<string, unknown>>;
  return rows.map((row) => ({
    id: Number(row.id), name: String(row.name),
    promoMin: Number(row.promo_min), promoMax: Number(row.promo_max),
    autonomyMin: Number(row.autonomy_min), autonomyMax: Number(row.autonomy_max),
    courseMin: Number(row.course_min), courseMax: Number(row.course_max),
    comment: String(row.comment), createdAt: new Date(Number(row.created_at) * 1000).toISOString(),
  }));
}
