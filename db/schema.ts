import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const submissions = sqliteTable("submissions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  choice: text("choice").notNull(),
  comment: text("comment").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});
