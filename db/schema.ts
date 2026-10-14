import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const submissions = sqliteTable("submissions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  choice: text("choice").notNull(),
  comment: text("comment").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const courseRankings = sqliteTable("course_rankings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  scores: text("scores").notNull(),
  ranking: text("ranking").notNull(),
  comment: text("comment").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const autonomyRankings = sqliteTable("autonomy_rankings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  scores: text("scores").notNull(),
  ranking: text("ranking").notNull(),
  comment: text("comment").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const promoRankings = sqliteTable("promo_rankings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  scores: text("scores").notNull(),
  ranking: text("ranking").notNull(),
  comment: text("comment").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});
