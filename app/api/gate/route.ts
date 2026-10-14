import { makeSessionCookie } from "../_auth";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({})) as { code?: string };
  const inviteCode = process.env.INVITE_CODE;
  if (!inviteCode) throw new Error("INVITE_CODE is not configured");
  if (!body.code || body.code !== inviteCode) return Response.json({ error: "invalid" }, { status: 401 });
  const cookie = await makeSessionCookie();
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0].trim();
  const secure = forwardedProto === "https" || new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return Response.json({ ok: true }, { headers: { "set-cookie": `aige_session=${cookie}; HttpOnly${secure}; SameSite=Lax; Path=/; Max-Age=1209600` } });
}
