const encoder = new TextEncoder();
const toHex = (bytes: ArrayBuffer) => [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");

async function signature(value: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is not configured");
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return toHex(await crypto.subtle.sign("HMAC", key, encoder.encode(value)));
}

export async function makeSessionCookie() {
  const issued = Math.floor(Date.now() / 1000);
  const value = `aige.${issued}`;
  return `${value}.${await signature(value)}`;
}

export async function hasValidSession(request: Request) {
  const match = request.headers.get("cookie")?.match(/(?:^|;\s*)aige_session=([^;]+)/);
  if (!match) return false;
  const [prefix, issuedRaw, sig] = match[1].split(".");
  const issued = Number(issuedRaw);
  if (prefix !== "aige" || !issued || !sig || Date.now() / 1000 - issued > 60 * 60 * 24 * 14) return false;
  return sig === await signature(`${prefix}.${issuedRaw}`);
}
