import { insertRankingSubmission } from "../../../db";
import { hasValidSession } from "../_auth";

const candidateIds = ["black-gold", "minimal-math", "flat-vector", "paper-collage", "voiced-minimal"];

export async function POST(request: Request) {
  if (!(await hasValidSession(request))) return Response.json({ error: "unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => ({})) as { name?: string; scores?: Record<string, number>; ranking?: string[]; comment?: string };
  const name = body.name?.trim().slice(0, 40);
  const scores = body.scores;
  const validScores = scores && candidateIds.every((id) => Number.isInteger(scores[id]) && scores[id] >= 1 && scores[id] <= 5);
  const validRanking = Array.isArray(body.ranking) && body.ranking.length === candidateIds.length && new Set(body.ranking).size === candidateIds.length && body.ranking.every((id) => candidateIds.includes(id));
  if (!name || !scores || !validScores || !validRanking) return Response.json({ error: "invalid" }, { status: 400 });
  insertRankingSubmission("course_rankings", { name, scores: JSON.stringify(scores), ranking: JSON.stringify(body.ranking), comment: body.comment?.trim().slice(0, 500) || "" });
  return Response.json({ ok: true });
}
