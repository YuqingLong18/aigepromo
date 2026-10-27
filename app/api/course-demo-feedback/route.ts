import { demoFeedbackCounts, insertDemoFeedback } from "../../../db";
import { categories, demoById, verdicts } from "../../../lib/course-demos";
import { hasValidSession } from "../_auth";

type Item = { timeSec?: number; category?: string; suggestion?: string };

// the reviewer's own counts per lesson: GET ?name=…
export async function GET(request: Request) {
  if (!(await hasValidSession(request))) return Response.json({ error: "unauthorized" }, { status: 401 });
  const name = new URL(request.url).searchParams.get("name")?.trim().slice(0, 40);
  return Response.json({ counts: name ? demoFeedbackCounts(name) : {} });
}

export async function POST(request: Request) {
  if (!(await hasValidSession(request))) return Response.json({ error: "unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => ({})) as { name?: string; videoId?: string; verdict?: string; comment?: string; items?: Item[] };
  const name = body.name?.trim().slice(0, 40);
  const demo = typeof body.videoId === "string" ? demoById(body.videoId) : undefined;
  const verdict = verdicts.some((v) => v.id === body.verdict) ? body.verdict! : "";
  const comment = typeof body.comment === "string" ? body.comment.trim().slice(0, 2000) : "";
  const items = Array.isArray(body.items) ? body.items.slice(0, 50).map((it) => ({
    timeSec: Number(it?.timeSec),
    category: (categories as readonly string[]).includes(it?.category ?? "") ? it!.category! : "",
    suggestion: typeof it?.suggestion === "string" ? it.suggestion.trim().slice(0, 1000) : "",
  })) : [];
  const valid = verdict && items.every((it) => Number.isInteger(it.timeSec) && it.timeSec >= 0 && it.timeSec <= 3600 && it.suggestion);
  if (!name || !demo || !valid) return Response.json({ error: "invalid" }, { status: 400 });
  insertDemoFeedback({ name, videoId: demo.id, verdict, comment, videoVersion: demo.version, items });
  return Response.json({ ok: true });
}
