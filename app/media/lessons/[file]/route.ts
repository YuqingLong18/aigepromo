import fs from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { hasValidSession } from "../../../api/_auth";

// Lesson videos and posters, kept out of git and out of the build: MEDIA_DIR (default ./media) holds lessons/<id>.mp4 + <id>.jpg,
// written by scripts/sync-lessons.mjs. Only reviewers who passed the invite code can load them. Supports Range requests,
// so the player can seek. A reverse proxy may serve the same folder directly instead (see deploy/nginx.conf.example).
const types: Record<string, string> = { ".mp4": "video/mp4", ".jpg": "image/jpeg" };

export async function GET(request: Request, { params }: { params: Promise<{ file: string }> }) {
  if (!(await hasValidSession(request))) return new Response("unauthorized", { status: 401 });
  const { file } = await params;
  if (!/^[a-z0-9-]+\.(mp4|jpg)$/.test(file)) return new Response("not found", { status: 404 });
  const full = path.join(path.resolve(/* turbopackIgnore: true */ process.env.MEDIA_DIR || "media"), "lessons", file);
  const stat = await fs.promises.stat(full).catch(() => null);
  if (!stat?.isFile()) return new Response("not found", { status: 404 });

  const etag = `"${stat.size.toString(36)}-${Math.floor(stat.mtimeMs).toString(36)}"`;
  const headers: Record<string, string> = {
    "content-type": types[path.extname(file)], "accept-ranges": "bytes", etag,
    "last-modified": stat.mtime.toUTCString(), "cache-control": "private, max-age=3600",
  };
  if (request.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers });

  const range = request.headers.get("range")?.match(/^bytes=(\d*)-(\d*)$/);
  if (range && (range[1] || range[2])) {
    let start = range[1] ? Number(range[1]) : stat.size - Number(range[2]);
    let end = range[1] && range[2] ? Number(range[2]) : stat.size - 1;
    start = Math.max(0, start); end = Math.min(end, stat.size - 1);
    if (start > end) return new Response(null, { status: 416, headers: { ...headers, "content-range": `bytes */${stat.size}` } });
    const body = Readable.toWeb(fs.createReadStream(full, { start, end })) as ReadableStream;
    return new Response(body, { status: 206, headers: { ...headers, "content-range": `bytes ${start}-${end}/${stat.size}`, "content-length": String(end - start + 1) } });
  }
  const body = Readable.toWeb(fs.createReadStream(full)) as ReadableStream;
  return new Response(body, { headers: { ...headers, "content-length": String(stat.size) } });
}
