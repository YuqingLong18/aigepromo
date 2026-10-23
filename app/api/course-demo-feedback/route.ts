import { insertDemoFeedback } from "../../../db";
import { demoById } from "../../../lib/course-demos";
import { hasValidSession } from "../_auth";

type Item = { timeSec?: number; suggestion?: string };

export async function POST(request: Request) {
  if (!(await hasValidSession(request))) return Response.json({ error: "unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => ({})) as { name?: string; videoId?: string; items?: Item[] };
  const name = body.name?.trim().slice(0, 40);
  const videoId = typeof body.videoId === "string" && demoById(body.videoId) ? body.videoId : null;
  const items = Array.isArray(body.items) ? body.items.slice(0, 30).map((it) => ({
    timeSec: Number(it?.timeSec),
    suggestion: typeof it?.suggestion === "string" ? it.suggestion.trim().slice(0, 1000) : "",
  })) : [];
  const valid = items.length > 0 && items.every((it) => Number.isInteger(it.timeSec) && it.timeSec >= 0 && it.timeSec <= 3600 && it.suggestion);
  if (!name || !videoId || !valid) return Response.json({ error: "invalid" }, { status: 400 });
  insertDemoFeedback({ name, videoId, items });
  return Response.json({ ok: true });
}
