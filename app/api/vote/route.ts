import { getDb } from "../../../db";
import { submissions } from "../../../db/schema";
import { hasValidSession } from "../_auth";

const validChoices = new Set([
  "zf_xiaoxiao", "zf_xiaoyi", "zf_xiaobei", "zf_026", "zf_084",
  "zm_yunxi", "zm_yunyang", "zm_yunjian", "zm_yunxia", "zm_031", "zm_057", "zm_016",
]);

export async function POST(request: Request) {
  if (!(await hasValidSession(request))) return Response.json({ error: "unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => ({})) as { name?: string; choices?: string[]; comment?: string };
  const name = body.name?.trim().slice(0, 40);
  const comment = body.comment?.trim().slice(0, 500) || "";
  const choices = Array.isArray(body.choices) ? [...new Set(body.choices)] : [];
  const hasFemale = choices.some((choice) => choice.startsWith("zf_"));
  const hasMale = choices.some((choice) => choice.startsWith("zm_"));
  if (!name || choices.length > validChoices.size || !choices.every((choice) => validChoices.has(choice)) || !hasFemale || !hasMale) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  await getDb().insert(submissions).values({ name, choice: JSON.stringify(choices), comment, createdAt: new Date() });
  return Response.json({ ok: true });
}
