import { hasValidSession } from "../_auth";

export async function GET(request: Request) {
  return Response.json({ authorized: await hasValidSession(request) });
}
