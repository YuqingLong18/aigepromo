import { env } from "cloudflare:workers";
import { desc } from "drizzle-orm";
import { getDb } from "../../../../db";
import { courseRankings, submissions } from "../../../../db/schema";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({})) as { code?: string };
  if (!body.code || body.code !== env.ADMIN_CODE) return Response.json({ error: "unauthorized" }, { status: 401 });
  const [rows, courseRows] = await Promise.all([
    getDb().select().from(submissions).orderBy(desc(submissions.createdAt)).limit(500),
    getDb().select().from(courseRankings).orderBy(desc(courseRankings.createdAt)).limit(500),
  ]);
  return Response.json({ rows, courseRows });
}
