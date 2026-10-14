import { getDb } from "../../../db";
import { submissions } from "../../../db/schema";
import { hasValidSession } from "../_auth";

const choices = new Set([
  "zf_xiaoxiao", "zf_xiaoyi", "zf_xiaobei", "zf_026", "zf_084",
  "zm_yunxi", "zm_yunyang", "zm_yunjian", "zm_yunxia", "zm_031", "zm_057", "zm_016",
]);

export async function POST(request: Request) {
  if (!(await hasValidSession(request))) return Response.json({ error: "unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => ({})) as { name?: string; choice?: string; comment?: string };
  const name = body.name?.trim().slice(0, 40);
  const comment = body.comment?.trim().slice(0, 500) || "";
  if (!name || !body.choice || !choices.has(body.choice)) return Response.json({ error: "invalid" }, { status: 400 });
  await getDb().insert(submissions).values({ name, choice: body.choice, comment, createdAt: new Date() });
  return Response.json({ ok: true });
}
