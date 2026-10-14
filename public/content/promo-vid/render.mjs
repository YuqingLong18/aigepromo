// Renders index.html frame by frame with headless Chromium and encodes it with ffmpeg.
// usage: SRC=<folder to serve> PAGE=<page path, e.g. A-keynote/> node render.mjs <outDir> [workers=3] [fps=30]
import { chromium } from 'playwright-core';
import { spawn } from 'child_process';
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = process.env.SRC || path.dirname(fileURLToPath(import.meta.url));
const out = process.argv[2] || '.'; const WORKERS = +(process.argv[3] || 3); const FPS = +(process.argv[4] || 30);
const FRAMES = 60 * FPS;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = path.join(root, u.endsWith('/') ? u + 'index.html' : u);
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
const port = srv.address().port;
const exe = process.env.CHROME || '/opt/pw-browsers/chromium-1194/chrome-linux/chrome';
const browser = await chromium.launch({ executablePath: exe, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function worker(w) {
  const from = Math.floor(FRAMES * w / WORKERS), to = Math.floor(FRAMES * (w + 1) / WORKERS);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '12', '-pix_fmt', 'yuv420p', path.join(out, `seg${w}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', e => console.error('page error', e.message));
  await page.goto(`http://127.0.0.1:${port}/${process.env.PAGE || ""}`); await page.waitForFunction(() => window.__ready);
  for (let f = from; f < to; f++) {
    await page.evaluate(t => window.renderFrame(t), f / FPS);
    const buf = await page.screenshot({ type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 60 === 0) console.log(`worker ${w}: frame ${f}/${to}`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
}
await Promise.all([...Array(WORKERS).keys()].map(worker));
await browser.close(); srv.close();
fs.writeFileSync(path.join(out, 'segs.txt'), [...Array(WORKERS).keys()].map(w => `file 'seg${w}.mp4'`).join('\n'));
console.log('done');
