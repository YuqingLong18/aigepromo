import { insertVoiceSubmission } from "../../../db";
import { hasValidSession } from "../_auth";

const validChoices = new Set([
  "female_a", "female_b", "female_c",
  "male_a", "male_b", "male_c", "male_d", "male_e", "male_f",
]);

export async function POST(request: Request) {
  if (!(await hasValidSession(request))) return Response.json({ error: "unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => ({})) as { name?: string; choices?: string[]; comment?: string };
  const name = body.name?.trim().slice(0, 40);
  const comment = body.comment?.trim().slice(0, 500) || "";
  const choices = Array.isArray(body.choices) ? [...new Set(body.choices)] : [];
  const hasFemale = choices.some((choice) => choice.startsWith("female_"));
  const hasMale = choices.some((choice) => choice.startsWith("male_"));
  if (!name || choices.length > validChoices.size || !choices.every((choice) => validChoices.has(choice)) || !hasFemale || !hasMale) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  insertVoiceSubmission({ name, choice: JSON.stringify(choices), comment });
  return Response.json({ ok: true });
}
