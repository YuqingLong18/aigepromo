import { insertDurationSubmission } from "../../../db";
import { hasValidSession } from "../_auth";

const MAX_MINUTES = 60;

function validRange(min: unknown, max: unknown): min is number {
  return typeof min === "number" && typeof max === "number" && Number.isFinite(min) && Number.isFinite(max) && min >= 0 && max <= MAX_MINUTES && min <= max;
}

export async function POST(request: Request) {
  if (!(await hasValidSession(request))) return Response.json({ error: "unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => ({})) as {
    name?: string; comment?: string;
    promoMin?: number; promoMax?: number;
    autonomyMin?: number; autonomyMax?: number;
    courseMin?: number; courseMax?: number;
  };
  const name = body.name?.trim().slice(0, 40);
  const comment = body.comment?.trim().slice(0, 500) || "";
  if (
    !name ||
    !validRange(body.promoMin, body.promoMax) ||
    !validRange(body.autonomyMin, body.autonomyMax) ||
    !validRange(body.courseMin, body.courseMax)
  ) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  insertDurationSubmission({
    name,
    promoMin: body.promoMin!, promoMax: body.promoMax!,
    autonomyMin: body.autonomyMin!, autonomyMax: body.autonomyMax!,
    courseMin: body.courseMin!, courseMax: body.courseMax!,
    comment,
  });
  return Response.json({ ok: true });
}
