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
`;

const globalForDb = globalThis as typeof globalThis & { aigeDb?: DatabaseSync };

export function getDb() {
  if (globalForDb.aigeDb) return globalForDb.aigeDb;
  const databasePath = path.resolve(/* turbopackIgnore: true */ process.env.DATABASE_PATH || "data/aigepromo.sqlite");
  fs.mkdirSync(path.dirname(databasePath), { recursive: true });
  const db = new DatabaseSync(databasePath);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON;");
  db.exec(schema);
  globalForDb.aigeDb = db;
  return db;
}

const now = () => Math.floor(Date.now() / 1000);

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
