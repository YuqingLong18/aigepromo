import { getDb } from "../../../db";
import { autonomyRankings } from "../../../db/schema";
import { hasValidSession } from "../_auth";

const candidateIds = ["dots", "blocks", "lines", "model-mirror", "wrong-answer", "two-red-books"];

export async function POST(request: Request) {
  if (!(await hasValidSession(request))) return Response.json({ error: "unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => ({})) as { name?: string; scores?: Record<string, number>; ranking?: string[]; comment?: string };
  const name = body.name?.trim().slice(0, 40);
  const validScores = body.scores && candidateIds.every((id) => Number.isInteger(body.scores?.[id]) && body.scores[id] >= 1 && body.scores[id] <= 5);
  const validRanking = Array.isArray(body.ranking) && body.ranking.length === candidateIds.length && new Set(body.ranking).size === candidateIds.length && body.ranking.every((id) => candidateIds.includes(id));
  if (!name || !validScores || !validRanking) return Response.json({ error: "invalid" }, { status: 400 });
  await getDb().insert(autonomyRankings).values({ name, scores: JSON.stringify(body.scores), ranking: JSON.stringify(body.ranking), comment: body.comment?.trim().slice(0, 500) || "", createdAt: new Date() });
  return Response.json({ ok: true });
}
