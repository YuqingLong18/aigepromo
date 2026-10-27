// Build the lesson catalog and the web copies of every finished lesson video from the ai-literacy-zh project.
//   node scripts/sync-lessons.mjs [path/to/ai-literacy-zh] [--jobs 3] [--catalog-only]
// Reads textbook/lessons*.tsv there, re-encodes each outputs/<id>/<id>_zh.mp4 to 720p H.264 (about 2.5 MB per minute,
// a quarter of the 1080p masters) into media/lessons/<id>.mp4 with a poster <id>.jpg, and writes lib/lessons.json.
// Only lessons whose master is newer than the web copy are re-encoded. media/ is not in git (about 0.8 GB for
// 124 lessons): copy it to the server with scripts/push-media.sh. MEDIA_DIR overrides the folder.
import fs from "node:fs";
import path from "node:path";
import { spawn, execFileSync } from "node:child_process";

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const opt = (name, dflt) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : dflt; };
const src = path.resolve(args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--jobs") || "../ai-literacy-zh");
const jobs = Number(opt("--jobs", 3));
const root = process.cwd();
const outDir = path.join(path.resolve(process.env.MEDIA_DIR || "media"), "lessons");
fs.mkdirSync(outDir, { recursive: true });

// Books in display order. Chapter names come from the textbooks' chapter title pages.
const books = [
  { id: "primary", label: "小学", name: "《人工智能通识》小学版", tsv: "lessons-primary.tsv", prefix: (c, l) => `primary-u${c}-lesson-${l}`, chapterLabel: (c) => `第${c}单元`, lessonLabel: (l) => `第${l}课`,
    chapters: { 1: "从梦想到现实", 2: "身边的人工智能", 3: "人工智能前沿", 4: "人工智能起源", 5: "人工智能发展", 6: "人工智能基础", 7: "深度学习时代" } },
  { id: "middle", label: "初中", name: "《人工智能》初中通识版", tsv: "lessons-middle.tsv", prefix: (c, l) => `middle-ch${c}-lesson-${l}`, chapterLabel: (c) => `第${cn(c)}章`, lessonLabel: (l) => `第${cn(l)}节`,
    chapters: { 1: "什么是人工智能", 2: "人工智能的诞生", 3: "人工智能发展史", 4: "人工智能前沿", 5: "人工智能伦理", 6: "人工智能基础方法", 7: "深度学习方法" } },
  { id: "high", label: "高中", name: "《AI通识》高中版", tsv: "lessons.tsv", prefix: (c, l) => `ch${c}-lesson-${l}`, chapterLabel: (c) => `第${cn(c)}章`, lessonLabel: (l) => `第${cn(l)}节`,
    chapters: { 1: "人工智能概述", 2: "人工智能基础", 3: "人工智能应用", 4: "人工智能交叉" } },
];
function cn(n) { const d = "零一二三四五六七八九"; n = Number(n); return n <= 10 ? (n === 10 ? "十" : d[n]) : n < 20 ? "十" + d[n - 10] : d[Math.floor(n / 10)] + "十" + (n % 10 ? d[n % 10] : ""); }

const probe = (f) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString().trim());
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;

const catalog = [], todo = [];
for (const book of books) {
  const rows = fs.readFileSync(path.join(src, "textbook", book.tsv), "utf8").trim().split("\n").slice(1).map((r) => r.split("\t"));
  for (const [chapter, lesson, title] of rows) {
    const id = book.prefix(chapter, String(lesson).padStart(2, "0"));
    const master = path.join(src, "outputs", id, `${id}_zh.mp4`);
    if (!fs.existsSync(master)) { console.warn(`skip ${id}: no MP4 yet`); continue; }
    const mtime = fs.statSync(master).mtime;
    const web = path.join(outDir, `${id}.mp4`);
    if (!flag("--catalog-only") && (!fs.existsSync(web) || fs.statSync(web).mtimeMs < mtime.getTime())) todo.push({ id, master, web });
    catalog.push({
      id, book: book.id, chapter: Number(chapter), chapterTitle: `${book.chapterLabel(chapter)} ${book.chapters[chapter] ?? ""}`.trim(),
      lesson: Number(lesson), lessonLabel: book.lessonLabel(lesson), title: title.replace("杰弗里e辛顿", "杰弗里·辛顿"),
      length: fmt(probe(master)), version: mtime.toISOString().slice(0, 10),
    });
  }
}
fs.writeFileSync(path.join(root, "lib/lessons.json"), JSON.stringify({ books: books.map(({ id, label, name }) => ({ id, label, name })), lessons: catalog }, null, 1) + "\n");
console.log(`catalog: ${catalog.length} lessons -> lib/lessons.json; ${todo.length} to encode`);

function run(cmd, argv) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, argv, { stdio: ["ignore", "ignore", "pipe"] });
    let err = ""; p.stderr.on("data", (d) => { err += d; });
    p.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`${cmd} failed: ${err.slice(-400)}`))));
  });
}
async function encode({ id, master, web }) {
  const tmp = web.replace(/\.mp4$/, ".part.mp4");
  await run("ffmpeg", ["-v", "error", "-y", "-i", master, "-vf", "scale=-2:720", "-c:v", "libx264", "-preset", "slow", "-crf", "28", "-tune", "animation",
    "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", tmp]);
  fs.renameSync(tmp, web);
  await run("ffmpeg", ["-v", "error", "-y", "-ss", "4", "-i", web, "-frames:v", "1", "-vf", "scale=640:-2", "-q:v", "5", web.replace(/\.mp4$/, ".jpg")]);
  console.log(`encoded ${id} (${(fs.statSync(web).size / 1048576).toFixed(1)} MB)`);
}
let next = 0;
await Promise.all(Array.from({ length: Math.min(jobs, todo.length) }, async () => { while (next < todo.length) await encode(todo[next++]); }));
const total = fs.readdirSync(outDir).reduce((n, f) => n + fs.statSync(path.join(outDir, f)).size, 0);
console.log(`${path.relative(root, outDir)}: ${(total / 1048576).toFixed(0)} MB`);
