import { env } from "cloudflare:workers";
import { makeSessionCookie } from "../_auth";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({})) as { code?: string };
  if (!body.code || body.code !== env.INVITE_CODE) return Response.json({ error: "invalid" }, { status: 401 });
  const cookie = await makeSessionCookie();
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return Response.json({ ok: true }, { headers: { "set-cookie": `aige_session=${cookie}; HttpOnly${secure}; SameSite=Lax; Path=/; Max-Age=1209600` } });
}
