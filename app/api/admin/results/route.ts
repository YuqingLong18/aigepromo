import { listDemoFeedback, listDurationSubmissions, listRankingSubmissions, listVoiceSubmissions } from "../../../../db";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({})) as { code?: string };
  const adminCode = process.env.ADMIN_CODE;
  if (!adminCode) throw new Error("ADMIN_CODE is not configured");
  if (!body.code || body.code !== adminCode) return Response.json({ error: "unauthorized" }, { status: 401 });
  const rows = listVoiceSubmissions();
  const courseRows = listRankingSubmissions("course_rankings");
  const autonomyRows = listRankingSubmissions("autonomy_rankings");
  const promoRows = listRankingSubmissions("promo_rankings");
  const durationRows = listDurationSubmissions();
  const demoRows = listDemoFeedback();
  return Response.json({ rows, courseRows, autonomyRows, promoRows, durationRows, demoRows });
}
