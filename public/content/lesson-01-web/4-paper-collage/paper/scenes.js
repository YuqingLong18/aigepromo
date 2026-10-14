// Audition C: "paper collage" explainer look (Vox-like): textured paper, cut-out halftone photos held with tape,
// ink label strips, highlighter swipes, red marker annotations, typewriter labels and stop-motion timing.

const P = { paper: '#ebe1cd', card: '#f8f3e7', white: '#fbf8f0', ink: '#1d1c1a', ink2: '#3b3833', red: '#d43f2a', redD: '#a92f1e', yel: '#ffd23f',
  blue: '#2f5fa7', sky: '#a9c8e8', teal: '#2a8f84', kraft: '#c49a6c', kraftD: '#a57c50', grey: '#7a7468', pink: '#eab0a5', green: '#86b06f', gold: '#e2b23c' };

// ---------------------------------------------------------------- paper grain (drawn once, deterministic)
{
  const c = document.getElementById('grain').getContext('2d'); c.fillStyle = P.paper; c.fillRect(0, 0, 1920, 1080);
  const r = rng(11);
  for (let i = 0; i < 34; i++) { const x = r() * 1920, y = r() * 1080, rad = 80 + r() * 260; const g = c.createRadialGradient(x, y, 0, x, y, rad); g.addColorStop(0, `rgba(150,110,60,${(0.03 + r() * 0.04).toFixed(3)})`); g.addColorStop(1, 'rgba(150,110,60,0)'); c.fillStyle = g; c.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
  const img = c.getImageData(0, 0, 1920, 1080), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 16; d[i] += n; d[i + 1] += n; d[i + 2] += n * 0.9; }
  c.putImageData(img, 0, 0);
  c.lineWidth = 1;
  for (let i = 0; i < 700; i++) { c.strokeStyle = `rgba(110,80,40,${(0.05 + r() * 0.07).toFixed(3)})`; const x = r() * 1920, y = r() * 1080, a = r() * 6.28, l = 8 + r() * 36; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l / 2 + (r() - 0.5) * 10, y + Math.sin(a) * l / 2 + (r() - 0.5) * 10, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
}

// ---------------------------------------------------------------- building blocks
const q = (el, sel) => el.querySelector(sel);
const qa = (el, sel) => [...el.querySelectorAll(sel)];
const TQ = t => Math.floor(t * 12) / 12;                     // stop-motion clock: animate "on twos" at 12 fps
function art(parent, cx, cy, w, h, inner, vb) {
  return add(parent, `<div class="art" style="left:${cx - w / 2}px;top:${cy - h / 2}px;width:${w}px;height:${h}px"><svg viewBox="${vb || `0 0 ${w} ${h}`}">${inner}</svg></div>`);
}
function tx(parent, x, y, html, o = {}) {
  const { size = 40, w = 1600, align = 'center', cls = '', lh = 1.28, col } = o;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return add(parent, `<div class="tx ${cls}" style="left:${left}px;top:${y}px;width:${w}px;text-align:${align};font-size:${size}px;line-height:${lh};${col ? `color:${col};` : ''}">${html}</div>`);
}
const tilt = (el, r) => { el.__r = r; gsap.set(el, { rotation: r }); return el; };
function stopEase(dur, base = 'power3.out') { const f = gsap.parseEase(base), n = Math.max(2, Math.round(dur * 12)); return p => f(Math.min(1, Math.ceil(p * n) / n)); }
const arr = els => (els instanceof Element ? [els] : [...els]);
// paper "slapped" onto the page: lands from slightly bigger with a small twist
function slap(els, t, o = {}) {
  const { dur = 0.3, stagger = 0.12, dr = 5, s = 1.2 } = o;
  arr(els).forEach((el, i) => { const r = el.__r || 0; tl.set(el, { opacity: 0, scale: s, rotation: r + (i % 2 ? -dr : dr) }, 0); tl.to(el, { opacity: 1, scale: 1, rotation: r, duration: dur, ease: 'power2.out' }, t + i * stagger); });
}
// slide in from off-stage, animated on twos
function slide(els, t, o = {}) {
  const { dx = 0, dy = 0, dur = 0.6, stagger = 0.1 } = o;
  arr(els).forEach((el, i) => { tl.set(el, { opacity: 0, x: dx, y: dy }, 0); tl.set(el, { opacity: 1 }, t + i * stagger); tl.to(el, { x: 0, y: 0, duration: dur, ease: stopEase(dur) }, t + i * stagger); });
}
function fadeUp(els, t, o = {}) { const { y = 22, dur = 0.5, stagger = 0.1 } = o; tl.set(els, { opacity: 0, y }, 0); tl.to(els, { opacity: 1, y: 0, duration: dur, ease: 'power2.out', stagger }, t); }
// typewriter reveal (single-line labels)
function typeOn(el, t, cps = 22) {
  const n = Math.max(4, (el.textContent || '').trim().length), dur = n / cps;
  tl.set(el, { clipPath: 'inset(0% 100% 0% 0%)' }, 0); tl.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: dur, ease: `steps(${n})` }, t);
  tl.set(el, { clipPath: 'none' }, t + dur + 0.01);
}
// highlighter swipe on .hl spans
function mark(els, t, dur = 0.55) { tl.set(els, { backgroundSize: '0% 100%' }, 0); tl.to(els, { backgroundSize: '100% 100%', duration: dur, ease: 'power1.inOut', stagger: 0.25 }, t); }
function grp(sc, a, b) { const g = add(sc, '<div class="abs" style="inset:0"></div>'); tl.set(g, { autoAlpha: 0 }, 0); tl.set(g, { autoAlpha: 1 }, at(a, -0.05)); tl.to(g, { autoAlpha: 0, duration: 0.3, ease: stopEase(0.3, 'none') }, endOf(b, -0.3)); return g; }

// torn-edge clip-path for a w×h piece of paper
function torn(w, h, seed = 1, amp = 9, sides = 'tblr') {
  const r = rng(seed * 131 + 7), pts = [], st = 26;
  const j = on => (on ? r() * amp : 0);
  for (let x = 0; x <= w; x += st) pts.push([Math.min(x, w), j(sides.includes('t'))]);
  for (let y = st; y <= h; y += st) pts.push([w - j(sides.includes('r')), Math.min(y, h)]);
  for (let x = w - st; x >= 0; x -= st) pts.push([Math.max(x, 0), h - j(sides.includes('b'))]);
  for (let y = h - st; y > 0; y -= st) pts.push([j(sides.includes('l')), y]);
  return 'polygon(' + pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',') + ')';
}
const LINED = `repeating-linear-gradient(transparent 0 46px, rgba(47,95,167,.22) 46px 48px), linear-gradient(90deg, transparent 86px, rgba(212,63,42,.45) 86px 89px, transparent 89px), ${P.white}`;
const GRID = `linear-gradient(rgba(47,95,167,.16) 1.5px, transparent 1.5px) 0 0/40px 40px, linear-gradient(90deg, rgba(47,95,167,.16) 1.5px, transparent 1.5px) 0 0/40px 40px, #f3f0e4`;
// a piece of paper with optional torn edges and tape
function card(parent, x, y, w, h, o = {}) {
  const { rot = 0, bg = P.card, tear = false, seed = 1, tape = [], html = '', sides = 'tblr', amp = 9 } = o;
  const wr = add(parent, `<div class="cutw" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><div class="cut" style="background:${bg};${tear ? `clip-path:${torn(w, h, seed, amp, sides)}` : ''}"></div></div>`);
  wr.inner = add(wr, `<div class="abs" style="inset:0">${html}</div>`);
  tape.forEach(([px, py, a]) => add(wr, `<div class="tape" style="left:${px * w - 75}px;top:${py * h - 20}px;transform:rotate(${a}deg)"></div>`));
  return tilt(wr, rot);
}
function strip(parent, x, y, html, o = {}) {
  const { size = 48, cls = '', rot = 0, align = 'center' } = o;
  const s = add(parent, `<div class="strip ${cls}" style="left:${x}px;top:${y}px;font-size:${size}px">${html}</div>`);
  if (align === 'center') gsap.set(s, { xPercent: -50 }); if (align === 'right') gsap.set(s, { xPercent: -100 });
  return tilt(s, rot);
}
function scrap(parent, x, y, html, o = {}) {
  const { size = 30, bg = P.white, col = P.ink, rot = 0, cls = '' } = o;
  const s = add(parent, `<div class="scrap ${cls}" style="left:${x}px;top:${y}px;font-size:${size}px;background:${bg};color:${col}">${html}</div>`);
  gsap.set(s, { xPercent: -50, yPercent: -50 }); return tilt(s, rot);
}
function stamp(parent, x, y, html, o = {}) {
  const { size = 70, rot = -10 } = o;
  const s = add(parent, `<div class="stamp" style="left:${x}px;top:${y}px;font-size:${size}px">${html}</div>`);
  gsap.set(s, { xPercent: -50, yPercent: -50 }); return tilt(s, rot);
}
function stampIn(el, t, gain = 0.55) { const r = el.__r || 0; tl.set(el, { opacity: 0, scale: 1.9, rotation: r - 4 }, 0); tl.to(el, { opacity: 0.88, scale: 1, rotation: r, duration: 0.2, ease: 'power4.in' }, t); sfx('impact/brand-stamp', t + 0.18, gain); }
function sticker(parent, cx, cy, r, ic, o = {}) {
  const { bg = P.white, col = P.ink, rot = 0, sw = 1.7 } = o;
  const d = add(parent, `<div class="sticker" style="left:${cx - r}px;top:${cy - r}px;width:${2 * r}px;height:${2 * r}px;background:${bg}">${icon(ic)}</div>`);
  const s = d.firstElementChild; if (s) { s.setAttribute('width', r * 1.15); s.setAttribute('height', r * 1.15); s.style.stroke = col; s.setAttribute('stroke-width', sw); }
  return tilt(d, rot);
}
function photo(parent, src, x, y, w, h, o = {}) {
  const { rot = 0, color = false, tape = [[0.5, 0, -3]] } = o;
  const d = add(parent, `<div class="photo ${color ? 'color' : ''}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><div class="im"><img src="../common/assets/${src}"></div></div>`);
  tape.forEach(([px, py, a]) => add(d, `<div class="tape" style="left:${px * w - 75}px;top:${py * h - 20}px;transform:rotate(${a}deg)"></div>`));
  return tilt(d, rot);
}
function cap(parent, x, y, w, html, align = 'left') { return add(parent, `<div class="cap" style="left:${x}px;top:${y}px;width:${w}px;text-align:${align}">${html}</div>`); }
function pin(parent, x, y) { return art(parent, x, y, 40, 40, `<circle cx="22" cy="23" r="13" fill="rgba(60,30,10,.25)"/><circle cx="20" cy="20" r="13" fill="${P.red}"/><circle cx="16" cy="15" r="4" fill="rgba(255,255,255,.55)"/>`); }

// ---------------------------------------------------------------- red marker annotations (hand-drawn, drawn on with dashes)
function mk(parent) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'mk'); s.setAttribute('viewBox', '0 0 1920 1080'); parent.appendChild(s); return s; }
function mpath(svg, d, o = {}) {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d);
  if (o.col) p.style.stroke = o.col; if (o.w) p.style.strokeWidth = o.w; if (o.dash) p.setAttribute('stroke-dasharray', o.dash);
  svg.appendChild(p); return p;
}
function rEllipse(cx, cy, rx, ry, seed = 1, turns = 1.1) {
  const r = rng(seed * 97 + 5), n = 56, a0 = -2.3 + r() * 0.5; let d = '';
  for (let i = 0; i <= n; i++) { const a = a0 + i / n * turns * 2 * Math.PI, k = 1 + (r() - 0.5) * 0.035 + (i / n) * 0.07; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rx * k).toFixed(1) + ',' + (cy + Math.sin(a) * ry * k).toFixed(1); }
  return d;
}
function rLine(x1, y1, x2, y2, bow = 0.06) { const mx = (x1 + x2) / 2 - (y2 - y1) * bow, my = (y1 + y2) / 2 + (x2 - x1) * bow; return `M${x1},${y1} Q${mx.toFixed(1)},${my.toFixed(1)} ${x2},${y2}`; }
function head(x1, y1, x2, y2, s = 26) { const a = Math.atan2(y2 - y1, x2 - x1), b = 0.5; return `M${(x2 - Math.cos(a - b) * s).toFixed(1)},${(y2 - Math.sin(a - b) * s).toFixed(1)} L${x2},${y2} L${(x2 - Math.cos(a + b) * s).toFixed(1)},${(y2 - Math.sin(a + b) * s).toFixed(1)}`; }
function marrow(svg, x1, y1, x2, y2, t, o = {}) {
  const bow = o.bow ?? 0.08; const l = mpath(svg, rLine(x1, y1, x2, y2, bow), o);
  const mx = (x1 + x2) / 2 - (y2 - y1) * bow, my = (y1 + y2) / 2 + (x2 - x1) * bow;
  const h = mpath(svg, head(mx, my, x2, y2, o.hs || 26), o);
  draw(l, t, { dur: o.dur || 0.5 }); draw(h, t + (o.dur || 0.5) - 0.05, { dur: 0.18 }); return [l, h];
}
function mcircle(svg, cx, cy, rx, ry, t, seed = 1, o = {}) { const p = mpath(svg, rEllipse(cx, cy, rx, ry, seed), o); draw(p, t, { dur: o.dur || 0.6, ease: 'power1.inOut' }); return p; }
// red string between pins (sags a little)
function string(svg, a, b, t, dur = 0.5) { const p = mpath(svg, `M${a[0]},${a[1]} Q${(a[0] + b[0]) / 2},${Math.max(a[1], b[1]) + 46} ${b[0]},${b[1]}`, { col: '#b3311f', w: 4 }); draw(p, t, { dur }); return p; }

// ---------------------------------------------------------------- props drawn as paper cut-outs
const gear = (cx, cy, r, n, col, hole = P.paper) => {
  let d = ''; const ri = r * 0.8;
  for (let i = 0; i < n * 2; i++) { const a0 = i * Math.PI / n, a1 = (i + 1) * Math.PI / n, rr = i % 2 ? ri : r; d += (i ? 'L' : 'M') + (cx + Math.cos(a0) * rr).toFixed(1) + ',' + (cy + Math.sin(a0) * rr).toFixed(1) + 'L' + (cx + Math.cos(a1) * rr).toFixed(1) + ',' + (cy + Math.sin(a1) * rr).toFixed(1); }
  return `<path d="${d}Z" fill="${col}" stroke="${P.ink}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="${cx}" cy="${cy}" r="${(r * 0.28).toFixed(1)}" fill="${hole}" stroke="${P.ink}" stroke-width="2.5"/>`;
};
const SHD = 'filter="url(#ds)"';
const DEFS = `<defs><filter id="ds" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="4" dy="7" stdDeviation="4" flood-color="#46300f" flood-opacity=".3"/></filter></defs>`;
const puppet = (col = P.ink) => `<circle cx="0" cy="-58" r="16" fill="${col}"/><path d="M-16 -38 h32 l8 50 h-48z" fill="${col}"/><path d="M-16 -34 l-22 26 M16 -34 l22 26" stroke="${col}" stroke-width="8" stroke-linecap="round"/><path d="M-10 12 v28 M10 12 v28" stroke="${col}" stroke-width="8" stroke-linecap="round"/>`;
function theaterSVG(w = 760, h = 520) {
  return `${DEFS}<g ${SHD}><rect x="40" y="30" width="680" height="380" fill="#2c3a52"/><rect x="40" y="400" width="680" height="40" fill="${P.kraft}" stroke="${P.ink}" stroke-width="2.5"/>
    <g class="p1"><line x1="300" y1="30" x2="300" y2="190" stroke="${P.white}" stroke-width="2.5"/><g transform="translate(300,260)">${puppet(P.yel)}</g></g>
    <g class="p2"><line x1="460" y1="30" x2="460" y2="170" stroke="${P.white}" stroke-width="2.5"/><g transform="translate(460,240)">${puppet(P.sky)}</g></g>
    <path d="M40 30 h120 q-40 190 0 380 h-120z" fill="${P.red}" stroke="${P.redD}" stroke-width="3"/><path d="M720 30 h-120 q40 190 0 380 h120z" fill="${P.red}" stroke="${P.redD}" stroke-width="3"/>
    <path d="M30 20 h700 v46 q-44 30 -87 0 q-44 30 -87 0 q-44 30 -87 0 q-44 30 -87 0 q-44 30 -87 0 q-44 30 -87 0 q-44 30 -87 0 q-44 30 -91 0z" fill="${P.redD}"/></g>
    <g class="g1">${gear(250, 490, 50, 10, P.kraft)}</g><g class="g2">${gear(336, 512, 36, 8, P.gold)}</g>
    <g class="pul"><circle cx="520" cy="490" r="36" fill="none" stroke="${P.ink}" stroke-width="7"/><circle cx="520" cy="490" r="7" fill="${P.ink}"/></g><line x1="556" y1="490" x2="556" y2="410" stroke="${P.ink}" stroke-width="4"/><line x1="484" y1="490" x2="484" y2="540" stroke="${P.ink}" stroke-width="4"/><rect x="470" y="538" width="28" height="22" fill="${P.ink}"/>`;
}
function animTheater(a, s = 1) {
  const g1 = q(a, '.g1'), g2 = q(a, '.g2'), pu = q(a, '.pul'), p1 = q(a, '.p1'), p2 = q(a, '.p2');
  onFrame(t => { const u = TQ(t); g1.setAttribute('transform', `rotate(${u * 60} 250 490)`); g2.setAttribute('transform', `rotate(${-u * 83} 336 512)`); pu.setAttribute('transform', `rotate(${u * 50} 520 490)`);
    p1.setAttribute('transform', `rotate(${(Math.sin(u * 2.2) * 6).toFixed(1)} 300 30)`); p2.setAttribute('transform', `rotate(${(Math.sin(u * 1.9 + 1.5) * 7).toFixed(1)} 460 30)`); });
}

// ---------------------------------------------------------------- camera drift + chapter chrome
const cam = document.getElementById('cam');
DECOR.push(t => { cam.style.transform = `scale(${(1.022 + 0.01 * Math.sin(t * 0.13)).toFixed(4)}) translate(${(Math.sin(t * 0.07) * 7).toFixed(2)}px, ${(Math.cos(t * 0.09) * 5).toFixed(2)}px)`; });
const SECS = [];
const cornerEl = document.getElementById('corner');
function header(sc, beatId, num, zh, en) {
  const t0 = at(beatId);
  const band = card(sc, -60, 300, 2040, 400, { bg: P.kraft, tear: true, seed: num * 3, amp: 16, sides: 'tb', rot: -1.2 });
  const disc = art(sc, L(600, 430), 500, 300, 300, `${DEFS}<g ${SHD}><path d="${rEllipse(150, 150, 118, 118, num, 1.0).replace(/L/g, 'L')}Z" fill="${P.red}"/></g><text x="150" y="198" text-anchor="middle" font-size="150" font-weight="700" fill="${P.white}" font-family="Oswald, Noto Sans SC">${num}</text>`);
  const lab = tx(sc, L(790, 620), 370, L(`第${'一二三四五六七'[num - 1]}部分`, `Part ${num}`), { size: 34, w: 900, align: 'left', cls: 'type' });
  const tt = strip(sc, L(790, 620), 440, L(zh, en), { size: L(84, 66), align: 'left', rot: -1 });
  slide(band, t0 - 0.1, { dx: -2100, dur: 0.5 }); slap(disc, t0 + 0.3, { s: 1.4 }); typeOn(lab, t0 + 0.45); slide(tt, t0 + 0.55, { dx: 1300, dur: 0.5 });
  tl.to([band, disc, lab, tt], { opacity: 0, duration: 0.25, ease: stopEase(0.25, 'none') }, endOf(beatId, -0.3));
  sfx('transition/swipe-horizontal', t0 - 0.05, 0.5); sfx('container/card-snap', t0 + 0.32, 0.4);
  SECS.push({ a: endOf(beatId, -0.1), num, label: L(zh, en) });
}
DECOR.push(t => {
  let cur = null;
  SECS.forEach((s, i) => { const nx = SECS[i + 1]; const until = nx ? nx.a - BD['s' + (i + 2)] : TOTAL; if (t >= s.a && t < until) cur = s; });
  if (cornerEl.__c !== cur) { cornerEl.__c = cur; if (cur) { cornerEl.children[0].textContent = cur.num; cornerEl.children[1].textContent = cur.label; } }
  cornerEl.style.opacity = cur ? clamp((t - cur.a) / 0.3).toFixed(3) : 0;
});

// =====================================================================================
// INTRO
// =====================================================================================
{
  const sc = scene('title', 'questions');
  const g0 = grp(sc, 'title', 'title');
  const sheet = card(g0, 230, 170, 1460, 600, { bg: P.white, tear: true, seed: 2, rot: -1.2, tape: [[0.08, 0.02, -28], [0.93, 0.02, 25]] });
  const k = tx(g0, 330, 250, L('第一章　人工智能概述 · 第一节', 'Chapter 1 · Introduction to AI · Lesson 1'), { size: 32, w: 1100, align: 'left', cls: 'type' });
  const s1 = strip(g0, 330, 330, L('什么是', 'What is'), { size: L(110, 104), align: 'left', rot: -1.5 });
  const s2 = strip(g0, 330, 480, L('人工智能？', 'Artificial intelligence?'), { size: L(150, 100), align: 'left', cls: 'red', rot: 0.8 });
  const rb = sticker(g0, 1480, 330, 110, 'robot', { bg: P.yel, rot: 8 });
  const m0 = mk(g0);
  slide(sheet, at('title', 0), { dy: 900, dur: 0.6 }); typeOn(k, at('title', 0.6)); slide(s1, at('title', 1.2), { dx: -1400, dur: 0.45 }); slide(s2, at('title', 1.6), { dx: 1600, dur: 0.45 });
  slap(rb, at('title', 2.3)); mcircle(m0, 1480, 330, 150, 140, at('title', 2.7), 3);
  sfx('transition/swipe-horizontal', at('title', 0.05), 0.45); sfx('keyboard/type', at('title', 0.6), 0.35); sfx('container/card-snap', at('title', 1.6), 0.45);

  const g1 = grp(sc, 'life', 'life');
  [['face-id', '刷脸进站', 'Face-scan gates', P.sky, -4], ['device-speaker', '智能音箱', 'Smart speakers', P.yel, 2.5], ['robot', '送餐机器人', 'Delivery robots', P.pink, -1.5]].forEach(([ic, z, e, bg, r], i) => {
    const x = 480 + i * 480;
    const pc = card(g1, x - 200, 180, 400, 480, { bg: P.white, rot: r, tape: [[0.5, 0, i % 2 ? 4 : -4]], html: `<div class="abs" style="left:24px;top:24px;width:352px;height:330px;background:${bg}"></div>` });
    const st = sticker(pc.inner, 200, 190, 110, ic, { bg: 'transparent', sw: 1.5 }); st.style.filter = 'none';
    add(pc.inner, `<div class="tx type" style="left:0;top:380px;width:400px;text-align:center;font-size:${L(40, 34)}px">${L(z, e)}</div>`);
    slap(pc, at('life', 0.15 + i * 0.35));
  });
  sfx('container/card-snap', at('life', 0.15), 0.4); sfx('container/card-snap', at('life', 0.85), 0.35);

  const g2 = grp(sc, 'questions', 'questions');
  const qm = add(g2, `<div class="cutw" style="left:760px;top:120px;width:400px;height:520px"><div class="h" style="font-size:520px;line-height:1;color:${P.red};text-align:center;font-family:Oswald,Noto Sans SC;font-weight:700;text-transform:none">?</div></div>`);
  tilt(qm, 6);
  const qt = strip(g2, 960, 660, L('究竟什么是人工智能？', 'What exactly is AI?'), { size: 64, rot: -1 });
  slap(qm, at('questions', 0.1), { s: 1.6 }); slide(qt, at('questions', 0.5), { dy: 500, dur: 0.4 });
  onFrame(t => { qm.style.rotate = `${(Math.sin(TQ(t) * 2) * 3).toFixed(1)}deg`; });
  const m2 = mk(g2); mpath(m2, rLine(560, 790, 1360, 784, 0.01)); draw(qa(m2, 'path'), at('questions', 1.0), { dur: 0.5 });
  sfx('container/card-snap', at('questions', 0.12), 0.45);
}

// =====================================================================================
// 1 THE DREAM
// =====================================================================================
{
  const sc = scene('s1', 'band');
  header(sc, 's1', 1, '智能机器的梦想', 'The Dream of Intelligent Machines');
  // legends pinned on the board, linked by red string
  const gL = add(sc, '<div class="abs" style="inset:0"></div>');
  tl.set(gL, { autoAlpha: 0 }, 0); tl.set(gL, { autoAlpha: 1 }, at('yanshi', -0.05)); tl.to(gL, { autoAlpha: 0, duration: 0.3 }, endOf('yin', -0.3));
  const ttl = tx(gL, 960, 112, L('中国古代传说', 'Legends from ancient China'), { size: 40, cls: 'type' });
  typeOn(ttl, at('yanshi', 0.1));
  const L4 = [['yanshi', '西周', 'Western Zhou', '偃师', 'Yan Shi', '能歌善舞的人偶', 'a singing, dancing figure', 'music', -3],
              ['luban', '春秋', 'Spring & Autumn', '鲁班', 'Lu Ban', '飞三天的竹鸟', 'a bamboo bird that flew 3 days', 'feather', 2],
              ['zhuge', '三国', 'Three Kingdoms', '诸葛亮', 'Zhuge Liang', '运粮的“木牛流马”', 'the grain-carrying “wooden ox”', 'horse-toy', -1.5],
              ['yin', '唐代', 'Tang dynasty', '殷文亮', 'Yin Wenliang', '会“劝酒”的机器人', 'a robot that urged guests to drink', 'glass-full', 3]];
  const XL = [300, 740, 1180, 1620], mL = mk(gL);
  L4.forEach(([id, ez, ee, nz, ne, dz, de, ic, r], i) => {
    const t0 = at(id, 0.05), x = XL[i];
    const c = card(gL, x - 185, 210, 370, 470, { bg: i % 2 ? P.white : P.card, rot: r, html: `
      <div class="tx type" style="left:0;top:34px;width:370px;text-align:center;font-size:26px;color:${P.red}">${L(ez, ee)}</div>
      <div class="tx h" style="left:0;top:268px;width:370px;text-align:center;font-size:${L(56, 50)}px"><span class="hl">${L(nz, ne)}</span></div>
      <div class="tx" style="left:10px;top:${L(352, 344)}px;width:350px;text-align:center;font-size:${L(28, 23)}px;color:${P.ink2}">${L(dz, de)}</div>` });
    const st = sticker(c.inner, 185, 165, 82, ic, { bg: [P.pink, P.sky, P.kraft, P.yel][i] });
    const pn = pin(gL, x, 222);
    slap(c, t0); slap(pn, t0 + 0.25, { s: 2 }); mark(q(c, '.hl'), t0 + 0.6);
    if (i) string(mL, [XL[i - 1], 222], [x, 222], t0 + 0.3);
    sfx(i % 2 ? 'ui/click-soft' : 'container/card-snap', t0 + 0.05, 0.4);
    onFrame(t => { st.style.rotate = `${(Math.sin(TQ(t) * 2 + i) * 4).toFixed(1)}deg`; });
  });
  stampIn(stamp(gL, 960, 800, L('以上均为传说', 'These are legends'), { size: L(96, 84), rot: -9 }), at('yin', 3.6));

  // Hephaestus
  const gH = grp(sc, 'hephaestus', 'hephaestus');
  const ph = photo(gH, 'hephaestus.jpg', 150, 190, 720, 424, { rot: -2.5, tape: [[0.1, 0.02, -30], [0.9, 0.02, 30]] });
  cap(gH, 160, 650, 720, L('图1.1.1　古罗马浮雕：工匠之神赫菲斯托斯正在打造盾牌', 'Fig. 1.1.1  Ancient Roman relief: Hephaestus, god of craftsmen, forging a shield'));
  slap(ph, at('hephaestus', 0.05));
  const hk = tx(gH, 1060, 200, L('古希腊神话', 'Greek mythology'), { size: 32, w: 800, align: 'left', cls: 'type red' });
  const hn = strip(gH, 1060, 250, L('赫菲斯托斯', 'Hephaestus'), { size: 84, align: 'left', rot: -1.2 });
  const hd = tx(gH, 1064, 370, L('火与工匠之神', 'God of fire and craftsmen'), { size: 36, w: 800, align: 'left' });
  typeOn(hk, at('hephaestus', 0.3)); slide(hn, at('hephaestus', 0.5), { dx: 1000, dur: 0.45 }); fadeUp(hd, at('hephaestus', 0.9));
  const gs = [0, 1, 2].map(i => sticker(gH, 1130 + i * 170, 560, 70, 'robot', { bg: P.gold, rot: [-6, 3, 7][i] }));
  slap(gs, at('hephaestus', 1.6), { stagger: 0.15 });
  const hs = tx(gH, 1064, 660, L('用<span class="hl">黄金</span>制成的自动仆人', 'Automatic servants made of <span class="hl">gold</span>'), { size: 42, w: 820, align: 'left' });
  fadeUp(hs, at('hephaestus', 2.2)); mark(q(hs, '.hl'), at('hephaestus', 2.6));
  const mH = mk(gH); mcircle(mH, 300, 400, 120, 170, at('hephaestus', 1.0), 5);
  sfx('container/card-snap', at('hephaestus', 1.6), 0.35);

  // longing
  const gG = grp(sc, 'longing', 'longing');
  const lw = [['传说', 'Legends', '并无事实考证', 'not historical fact', 'paper'], ['向往', 'Longing', '对智能机器的向往', 'for intelligent machines', 'red'], ['探索', 'Exploration', '推动科学家不断探索', 'drives scientists forward', 'blue']];
  const mG = mk(gG);
  lw.forEach(([z, e, dz, de, cls], i) => {
    const x = 420 + i * 540, t = at('longing', 0.1 + i * 1.3);
    const s = strip(gG, x, 380, L(z, e), { size: L(88, 62), cls, rot: [-2, 1.5, -1][i] });
    const d = tx(gG, x, 530, L(dz, de), { size: 34, w: 480, cls: 'type' });
    slap(s, t, { s: 1.4 }); typeOn(d, t + 0.3, 26);
    if (i) marrow(mG, x - 400, 440, x - 150, 440, t - 0.3, { bow: -0.12 });
  });
  sfx('container/card-snap', at('longing', 0.1), 0.35); sfx('container/card-snap', at('longing', 2.7), 0.35);

  // Hero's automatic theater
  const gR = grp(sc, 'hero', 'hero');
  const th = card(gR, 220, 190, 820, 600, { bg: P.white, rot: -1.5, tape: [[0.5, 0, 2]] });
  const thA = art(th.inner, 410, 300, 760, 560, theaterSVG());
  animTheater(thA);
  slap(th, at('hero', 0.05));
  const hy = tx(gR, 1180, 200, L('公元1世纪', '1st century AD'), { size: 32, w: 700, align: 'left', cls: 'type red' });
  const hn2 = strip(gR, 1180, 250, L('亚历山大里亚的希罗', 'Hero of Alexandria'), { size: L(60, 64), align: 'left', rot: 1 });
  const hd2 = tx(gR, 1184, 350, L('数学家兼工程师', 'Mathematician and engineer'), { size: 34, w: 700, align: 'left' });
  const hb = tx(gR, 1184, 405, L('著作《自动装置的制作》', 'Book: <i>On Automaton-Making</i>'), { size: 34, w: 700, align: 'left', cls: 'blu' });
  typeOn(hy, at('hero', 0.3)); slide(hn2, at('hero', 0.5), { dx: 900, dur: 0.45 }); fadeUp([hd2, hb], at('hero', 0.9));
  const chips = [['杠杆', 'Levers', P.kraft, -4], ['滑轮', 'Pulleys', P.white, 3], ['全自动', 'Fully automatic', P.yel, -2]].map(([z, e, bg, r], i) => scrap(gR, [1270, 1460, 1680][i] + (i === 2 ? L(0, 20) : 0), 560, L(z, e), { bg, size: 36, rot: r }));
  slap(chips, at('hero', 2.0), { stagger: 0.25 });
  sfx('container/card-snap', at('hero', 2.0), 0.35);

  // al-Jazari
  const gJ = grp(sc, 'jazari', 'jazari');
  const pg = card(gJ, 200, 180, 760, 560, { bg: LINED, rot: -2, tape: [[0.15, 0.02, -20], [0.85, 0.02, 18]] });
  add(pg.inner, `<svg class="abs" style="left:120px;top:150px" width="300" height="300" viewBox="0 0 300 300"><g fill="none" stroke="${P.blue}" stroke-width="3">${gear(110, 120, 80, 12, 'none', 'none')}${gear(220, 190, 52, 9, 'none', 'none')}</g></svg>`);
  qa(pg.inner, 'path, circle').forEach(p => { p.setAttribute('stroke', P.blue); p.setAttribute('fill', 'none'); });
  const n50 = card(gJ, 560, 300, 330, 300, { bg: P.white, tear: true, seed: 8, rot: 5, html: `<div class="n50 abs" style="left:0;top:20px;width:330px;text-align:center;font-family:Oswald;font-weight:700;font-size:220px;line-height:1;color:${P.red}">0</div>` });
  slap(pg, at('jazari', 0.05)); slap(n50, at('jazari', 0.6), { s: 1.4 });
  const n50t = q(n50, '.n50'); onFrame(t => { n50t.textContent = Math.round(50 * ease.out(prog(TQ(t), at('jazari', 0.8), 2.0))); });
  const jy = tx(gJ, 1120, 200, L('1136–1206 · 阿拉伯博学者', '1136–1206 · Arab polymath'), { size: 32, w: 760, align: 'left', cls: 'type red' });
  const jn = strip(gJ, 1120, 250, L('加扎利', 'Al-Jazari'), { size: 84, align: 'left', rot: -1 });
  const jb = tx(gJ, 1124, 380, L('《精巧机械装置的知识之书》', '<i>The Book of Knowledge of<br>Ingenious Mechanical Devices</i>'), { size: L(36, 34), w: 760, align: 'left', cls: 'blu' });
  const j5 = tx(gJ, 1124, 500, L('<span class="hl">50 种机械</span>，制作步骤详尽', '<span class="hl">50 machines</span>, built step by step'), { size: 40, w: 760, align: 'left' });
  typeOn(jy, at('jazari', 0.3)); slide(jn, at('jazari', 0.5), { dx: 900, dur: 0.45 }); fadeUp([jb, j5], at('jazari', 0.9)); mark(q(j5, '.hl'), at('jazari', 1.6));
  const fa = strip(gJ, 1124, 610, L('“现代工程之父”', '“Father of modern engineering”'), { size: L(52, 46), align: 'left', cls: 'yel', rot: -2 });
  slap(fa, at('jazari', 3.6), { s: 1.5 });
  sfx('progress/loading-tick', at('jazari', 0.8), 0.3); sfx('container/card-snap', at('jazari', 3.6), 0.45);

  // robot band: manuscript + blueprint sketch
  const gB = grp(sc, 'band', 'band');
  const bp = photo(gB, 'robot-band.jpg', 90, 200, 620, 426, { rot: 2, color: true, tape: [[0.5, 0, -2]] });
  cap(gB, 100, 660, 620, L('图1.1.2　加扎利的机器人乐团<br>左侧四位是由水力驱动的音乐机器人', 'Fig. 1.1.2  Al-Jazari’s robot band. The four figures on the left are water-powered musicians.'));
  slap(bp, at('band', 0.05));
  const sch = card(gB, 820, 140, 1000, 640, { bg: GRID, rot: -1, tape: [[0.1, 0.02, -25], [0.9, 0.02, 22]] });
  const sv = art(sch.inner, 500, 320, 1000, 640, `
    <g class="t1"><rect x="76" y="110" width="178" height="74" fill="${P.sky}"/><path d="M70 70 v120 h190 v-120" fill="none" stroke="${P.ink}" stroke-width="6" stroke-linejoin="round"/></g>
    <path d="M300 230 v120 h210 v-120" fill="none" stroke="${P.ink}" stroke-width="6" stroke-linejoin="round"/><rect class="w2" x="303" y="340" width="204" height="5" fill="${P.sky}"/>
    <g class="drops"></g><g class="jet"></g>
    <g class="wh">${gear(470, 470, 100, 12, P.kraft, '#f3f0e4')}</g>
    <line x1="470" y1="470" x2="760" y2="350" stroke="${P.ink}" stroke-width="5" stroke-linecap="round"/>
    <g transform="translate(790,300) scale(1.4)">${puppet(P.red)}</g><g><ellipse cx="760" cy="470" rx="70" ry="22" fill="${P.kraft}" stroke="${P.ink}" stroke-width="3"/><path d="M690 470 v70 a70 22 0 0 0 140 0 v-70" fill="${P.kraftD}" stroke="${P.ink}" stroke-width="3"/><ellipse cx="760" cy="470" rx="70" ry="22" fill="${P.kraft}" stroke="${P.ink}" stroke-width="3"/></g>
    <g class="stick"><rect x="742" y="330" width="12" height="110" rx="6" fill="${P.ink}"/></g>`);
  slap(sch, at('band', 0.3));
  const tb = at('band', 0.8);
  const mB = mk(gB);
  const CO = [[1020, 370, L('① 水箱翻转', '① Tank tips'), 905, 255], [1270, 800, L('② 水流推动叶轮', '② Water spins the wheel'), 1290, 690], [1640, 700, L('③ 玩偶演奏', '③ The figure plays'), 1585, 610]];
  CO.forEach(([x, y, s, ax, ay], i) => { const l = tx(gB, x, y, s, { size: L(32, 28), w: 420, cls: 'type red' }); fadeUp(l, tb + i * 1.5, { y: 0, dur: 0.2 }); marrow(mB, x + (i === 0 ? -40 : 0), y + (i === 0 ? 0 : -6), ax, ay, tb + i * 1.5 + 0.1, { dur: 0.35, hs: 18, w: 5 }); });
  const t1 = q(sv, '.t1'), w2 = q(sv, '.w2'), wh = q(sv, '.wh'), stick = q(sv, '.stick');
  const drops = q(sv, '.drops'), jet = q(sv, '.jet'); const D = [], J = [];
  function S1(p, tag, a) { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; }
  for (let i = 0; i < 7; i++) { D.push(S1(drops, 'circle', { r: 8, fill: P.blue })); J.push(S1(jet, 'circle', { r: 7, fill: P.blue })); }
  onFrame(t => {
    const p = TQ(t) - tb, tip = ease.inout(clamp(p / 0.8));
    t1.setAttribute('transform', `rotate(${(tip * 32).toFixed(2)} 260 190)`);
    D.forEach((d, i) => { const u = ((p - 0.6 - i * 0.07) % 0.5 + 0.5) % 0.5 / 0.5, on = p > 0.6 + i * 0.07 && p < 3; d.setAttribute('cx', 268 + u * 50); d.setAttribute('cy', 200 + u * u * 130); d.setAttribute('opacity', on ? 1 : 0); });
    const lvl = clamp((p - 0.8) / 1.2) * 70; w2.setAttribute('y', 345 - lvl); w2.setAttribute('height', lvl + 5);
    J.forEach((d, i) => { const u = ((p - 1.4 - i * 0.06) % 0.4 + 0.4) % 0.4 / 0.4, on = p > 1.4 + i * 0.06; d.setAttribute('cx', 470 - u * 20); d.setAttribute('cy', 352 + u * 40); d.setAttribute('opacity', on ? 1 : 0); });
    const sp = Math.max(0, p - 1.6); wh.setAttribute('transform', `rotate(${(sp < 1 ? sp * sp * 70 : 70 + (sp - 1) * 140).toFixed(1)} 470 470)`);
    const hit = p > 3.1 ? Math.abs(Math.sin((p - 3.1) * 7)) : 0; stick.setAttribute('transform', `rotate(${(-30 + hit * 34).toFixed(1)} 748 340)`);
  });
  sfx('container/card-snap', at('band', 0.3), 0.35); sfx('ui/tap-finger', tb + 3.3, 0.45); sfx('ui/tap-finger', tb + 3.75, 0.35);
}

// =====================================================================================
// 2 FROM AUTOMATION TO AI
// =====================================================================================
{
  const sc = scene('s2', 'origin');
  header(sc, 's2', 2, '从自动化到人工智能', 'From Automation to AI');
  const gM = grp(sc, 'mech', 'mech');
  const gears = art(gM, 960, 330, 900, 320, `${DEFS}<g ${SHD}><g class="a">${gear(330, 160, 115, 12, P.kraft)}</g><g class="b">${gear(530, 120, 72, 9, P.gold)}</g><g class="c">${gear(650, 215, 58, 8, P.red)}</g></g>`);
  slap(gears, at('mech', 0.1));
  onFrame(t => { const u = TQ(t); q(gears, '.a').setAttribute('transform', `rotate(${u * 40} 330 160)`); q(gears, '.b').setAttribute('transform', `rotate(${-u * 64 + 10} 530 120)`); q(gears, '.c').setAttribute('transform', `rotate(${u * 79} 650 215)`); });
  const mt = strip(gM, 960, 530, L('机械原理 → 机械自动化', 'Mechanics → automation'), { size: 56, rot: -1 });
  slide(mt, at('mech', 0.5), { dx: 1400, dur: 0.45 });
  [['train', '蒸汽机', 'Steam engine'], ['engine', '内燃机', 'Combustion engine'], ['bolt', '电力', 'Electricity']].forEach(([ic, z, e], i) => {
    const x = 640 + i * 320, s = sticker(gM, x, 720, 62, ic, { bg: [P.white, P.sky, P.yel][i], rot: [-5, 3, -2][i] });
    const l = tx(gM, x, 800, L(z, e), { size: L(32, 26), w: 320, cls: 'type' });
    slap(s, at('mech', 1.2 + i * 0.3)); fadeUp(l, at('mech', 1.35 + i * 0.3));
  });
  sfx('container/card-snap', at('mech', 0.1), 0.35); sfx('ui/click-soft', at('mech', 1.2), 0.4);

  const gT = grp(sc, 'limited', 'limited');
  const b1 = card(gT, 560, 600, 260, 170, { bg: P.sky, tear: true, seed: 21, sides: 't' }), b2 = card(gT, 1100, 240, 260, 530, { bg: P.red, tear: true, seed: 22, sides: 't' });
  add(gT, `<div class="abs" style="left:420px;top:768px;width:1080px;height:6px;background:${P.ink}"></div>`);
  tl.set([b1, b2], { scaleY: 0, transformOrigin: '50% 100%' }, 0);
  to(b1, at('limited', 0.2), { scaleY: 1, duration: 0.7, ease: stopEase(0.7) }); to(b2, at('limited', 1.2), { scaleY: 1, duration: 0.9, ease: stopEase(0.9) });
  const r1 = sticker(gT, 690, 520, 70, 'robot', { rot: -6 }), r2 = sticker(gT, 1230, 160, 70, 'brain', { bg: P.pink, rot: 5 });
  slap(r1, at('limited', 0.7)); slap(r2, at('limited', 1.9));
  const l1 = tx(gT, 690, 800, L('自动化机器：<span class="blu">单一、有限</span>', 'Machines: <span class="blu">narrow, limited</span>'), { size: 36, w: 600 });
  const l2 = tx(gT, 1230, 800, L('人类：<span class="red">丰富而高超</span>', 'Humans: <span class="red">rich and powerful</span>'), { size: 36, w: 600 });
  fadeUp(l1, at('limited', 0.6)); fadeUp(l2, at('limited', 1.8));
  const mT = mk(gT); marrow(mT, 830, 590, 1080, 280, at('limited', 2.4), { bow: -0.15 });
  sfx('ui/focus', at('limited', 1.2), 0.35);

  const gO = grp(sc, 'origin', 'origin');
  const bulb = art(gO, 960, 330, 300, 340, `${DEFS}<g ${SHD}><path class="glass" d="M150 30 C88 30 58 80 68 124 C76 162 108 172 110 214 H190 C192 172 224 162 232 124 C242 80 212 30 150 30Z" fill="${P.white}" stroke="${P.ink}" stroke-width="4"/><rect x="110" y="220" width="80" height="24" fill="${P.grey}" stroke="${P.ink}" stroke-width="3"/><rect x="118" y="246" width="64" height="22" fill="${P.grey}" stroke="${P.ink}" stroke-width="3"/></g><path d="M130 214 V150 L150 130 L170 150 V214" stroke="${P.ink}" stroke-width="4" fill="none"/>`);
  slap(bulb, at('origin', 0.1));
  tl.to(q(bulb, '.glass'), { attr: { fill: P.yel }, duration: 0.01 }, at('origin', 1.6));
  const mO = mk(gO);
  [[-1, -0.2], [-0.8, -0.8], [0, -1], [0.8, -0.8], [1, -0.2]].forEach(([dx, dy], i) => { const p = mpath(mO, rLine(960 + dx * 175, 300 + dy * 150, 960 + dx * 235, 300 + dy * 205, 0.02)); draw(p, at('origin', 1.65 + i * 0.05), { dur: 0.2 }); });
  const oq = strip(gO, 960, 560, L('如何让机器拥有类似人的智能？', 'How can machines gain human-like intelligence?'), { size: L(60, 50), rot: -1 });
  const os = strip(gO, 960, 680, L('人工智能思想的源头', 'Where the idea of AI began'), { size: 44, cls: 'yel', rot: 1.5 });
  slide(oq, at('origin', 0.5), { dx: -1500, dur: 0.45 }); slap(os, at('origin', 2.4), { s: 1.5 });
  sfx('ui/toggle-on', at('origin', 1.6), 0.5); sfx('container/card-snap', at('origin', 2.4), 0.4);
}

// =====================================================================================
// 2b intelligence; animals vs humans
// =====================================================================================
{
  const sc = scene('intel', 'animals');
  const gI = grp(sc, 'intel', 'intel');
  const df = tx(gI, 960, 120, L('“智能”：生物所具备的<span class="hl">一般性精神能力</span>', '“Intelligence”: the <span class="hl">general mental ability</span> of living things'), { size: 52, cls: 'h' });
  fadeUp(df, at('intel', 0.1)); mark(q(df, '.hl'), at('intel', 0.7));
  const br = sticker(gI, 960, 530, 120, 'brain', { bg: P.pink, rot: -4 });
  slap(br, at('intel', 0.6), { s: 1.5 });
  const ab = L(['推理', '理解', '计划', '解决问题', '抽象思维', '表达意念', '语言', '学习'], ['Reasoning', 'Understanding', 'Planning', 'Problem-solving', 'Abstract thought', 'Expressing ideas', 'Language', 'Learning']);
  const BG = [P.white, P.kraft, P.yel, P.sky, P.white, P.pink, P.kraft, P.yel];
  const chips = ab.map((a, i) => { const ang = -Math.PI / 2 + i * Math.PI / 4 + 0.2; return scrap(gI, 960 + Math.cos(ang) * 470, 530 + Math.sin(ang) * 260, a, { bg: BG[i], size: 34, rot: [-4, 3, -2, 5, -3, 2, -5, 4][i] }); });
  slap(chips, at('intel', 1.4), { stagger: 0.18 });
  sfx('ui/click-soft', at('intel', 1.4), 0.35);

  const gA = grp(sc, 'animals', 'animals');
  const ca = card(gA, 240, 190, 640, 620, { bg: P.kraft, tear: true, seed: 31, rot: -2 }), ch = card(gA, 1040, 190, 640, 620, { bg: P.white, tear: true, seed: 32, rot: 1.5 });
  const sa = sticker(gA, 560, 360, 100, 'paw', { rot: -6 }), sh = sticker(gA, 1360, 360, 100, 'user', { bg: P.sky, rot: 5 });
  const ta = strip(gA, 560, 500, L('动物', 'Animals'), { size: 52, rot: -2 }), td = tx(gA, 560, 600, L('控制肢体、追踪猎物、逃离风险<br>甚至学习、组织、规划', 'Control movement, track prey, escape danger,<br>even learn and plan'), { size: L(32, 27), w: 620 });
  const thh = strip(gA, 1360, 500, L('人类', 'Humans'), { size: 52, cls: 'red', rot: 1.5 }), thd = tx(gA, 1360, 600, L('更加高级和全面<br>尤其擅长<span class="hl">抽象思维</span>', 'More advanced and complete,<br>especially in <span class="hl">abstract thought</span>'), { size: 34, w: 600 });
  slap([ca, sa], at('animals', 0.1)); slap(ta, at('animals', 0.3)); fadeUp(td, at('animals', 0.5));
  slap([ch, sh], at('animals', 1.8)); slap(thh, at('animals', 2.0)); fadeUp(thd, at('animals', 2.2)); mark(q(thd, '.hl'), at('animals', 2.8));
  sfx('container/card-snap', at('animals', 0.1), 0.35); sfx('container/card-snap', at('animals', 1.8), 0.35);
}

// =====================================================================================
// 2c McCarthy, quote, computation
// =====================================================================================
{
  const sc = scene('mccarthy', 'compute');
  const gC = add(sc, '<div class="abs" style="inset:0"></div>');
  tl.set(gC, { autoAlpha: 1 }, 0); tl.to(gC, { autoAlpha: 0, duration: 0.3 }, endOf('quote', -0.3));
  const ph = photo(gC, 'mccarthy.jpg', 150, 220, 600, 450, { rot: -3, tape: [[0.12, 0.03, -35], [0.88, 0.03, 33]] });
  cap(gC, 160, 710, 600, L('图1.1.3　约翰·麦卡锡（1927–2011）', 'Fig. 1.1.3  John McCarthy (1927–2011)'));
  slap(ph, at('mccarthy', 0.05));
  const nk = tx(gC, 900, 260, L('美国计算机学家', 'American computer scientist'), { size: 32, w: 900, align: 'left', cls: 'type red' });
  const nn = strip(gC, 900, 310, L('约翰·麦卡锡', 'John McCarthy'), { size: 92, align: 'left', rot: -1.5 });
  const nt = tx(gC, 904, 460, L('提出了<span class="hl">“人工智能”</span>一词', 'Coined the term <span class="hl">“artificial intelligence”</span>'), { size: 46, w: 940, align: 'left' });
  typeOn(nk, at('mccarthy', 0.3)); slide(nn, at('mccarthy', 0.5), { dx: 1100, dur: 0.45 }); fadeUp(nt, at('mccarthy', 0.9)); mark(q(nt, '.hl'), at('mccarthy', 1.5));
  tl.to([nk, nn, nt], { opacity: 0, duration: 0.25 }, endOf('mccarthy', -0.3));
  const qc = card(gC, 880, 190, 900, L(340, 430), { bg: P.white, rot: 1.2, tape: [[0.5, 0, -2]], html: `
    <div class="tx" style="left:60px;top:58px;width:790px;font-size:${L(46, 42)}px;line-height:1.5;font-weight:${L(700, 600)}">${L('“人工智能是制造<span class="hl r">智能机器</span>的科学与工程，尤其是指<span class="hl r">智能的计算机程序</span>。”', '“The science and engineering of making <span class="hl r">intelligent machines</span>, especially <span class="hl r">intelligent computer programs</span>.”')}</div>
    <div class="tx type" style="left:60px;top:${L(240, 335)}px;width:700px;font-size:30px;color:${P.grey}">— ${L('约翰·麦卡锡', 'John McCarthy')}</div>` });
  slap(qc, at('quote', 0.1)); mark(qa(qc, '.hl'), at('quote', 0.9), 0.5);
  const hard = strip(gC, 1330, L(600, 680), L('比制造自动化机器<span style="color:var(--red)">更高、更难</span>', 'Far <span style="color:var(--red)">higher and harder</span> than automatic machines'), { size: L(46, 38), cls: 'paper', rot: -1.5 });
  slap(hard, at('quote', 2.6), { s: 1.4 });
  sfx('container/card-snap', at('quote', 0.1), 0.4); sfx('container/card-snap', at('quote', 2.6), 0.35);

  const gP = grp(sc, 'compute', 'compute');
  const s1 = sticker(gP, 420, 380, 130, 'brain', { bg: P.pink, rot: -5 }), s3 = sticker(gP, 1500, 380, 130, 'device-desktop', { bg: P.sky, rot: 4 });
  const mid = art(gP, 960, 380, 320, 280, `${DEFS}<g ${SHD}><g class="ga">${gear(120, 130, 78, 11, P.kraft)}</g><g class="gb">${gear(228, 168, 50, 8, P.gold)}</g></g>`);
  slap(s1, at('compute', 0.1)); slap(mid, at('compute', 0.7)); slap(s3, at('compute', 1.3));
  onFrame(t => { const u = TQ(t); q(mid, '.ga').setAttribute('transform', `rotate(${u * 70} 120 130)`); q(mid, '.gb').setAttribute('transform', `rotate(${-u * 104} 228 168)`); });
  const mP = mk(gP); marrow(mP, 580, 380, 770, 380, at('compute', 0.5), { bow: -0.12 }); marrow(mP, 1150, 380, 1340, 380, at('compute', 1.1), { bow: -0.12 });
  [[420, '人的思维过程', 'Human thinking', 'red'], [960, '计算', 'Computation', ''], [1500, '机器复现', 'A machine reproduces it', 'blu']].forEach(([x, z, e, c], i) => { const l = tx(gP, x, 560, L(z, e), { size: L(44, 46), w: 540, cls: 'h ' + c }); fadeUp(l, at('compute', 0.3 + i * 0.6)); });
  const eq = tx(gP, 960, 700, L('人的思维过程，可以表示为<span class="hl">计算过程</span>', 'Human thinking can be represented as <span class="hl">computation</span>'), { size: 44 });
  fadeUp(eq, at('compute', 2.4)); mark(q(eq, '.hl'), at('compute', 2.9));
  sfx('magic/ai-process', at('compute', 0.7), 0.3);
}

// =====================================================================================
// Definition, keys, quiz
// =====================================================================================
{
  const sc = scene('def', 'quiz2');
  const gD = add(sc, '<div class="abs" style="inset:0"></div>');
  tl.to(gD, { autoAlpha: 0, duration: 0.3 }, endOf('keys', -0.3));
  const dc = card(gD, 230, 150, 1460, 340, { bg: P.white, rot: -0.8, tape: [[0.06, 0.05, -35], [0.94, 0.05, 35]], html: `
    <div class="tx type" style="left:0;top:34px;width:1460px;text-align:center;font-size:32px;color:${P.red}">${L('人工智能的定义', 'Defining AI')}</div>
    <div class="tx h" style="left:40px;top:${L(96, 100)}px;width:1380px;text-align:center;font-size:${L(76, 64)}px;line-height:1.3">${L('人工智能是探讨用<span class="hl b">计算机</span><br><span class="hl">模拟人类智能行为</span>的科学', 'AI is the science of using <span class="hl b">computers</span><br>to <span class="hl">simulate human intelligent behavior</span>')}</div>` });
  slide(dc, at('def', 0.05), { dy: 900, dur: 0.5 }); mark(qa(dc, '.hl'), at('def', 1.0), 0.6);
  sfx('transition/swipe-horizontal', at('def', 0.05), 0.4);
  const kc = sticker(gD, 560, 640, 90, 'device-desktop', { bg: P.sky, rot: -5 }), kb = sticker(gD, 1360, 640, 90, 'brain', { bg: P.pink, rot: 4 });
  const kt1 = tx(gD, 560, 760, L('实现手段：<span class="blu">计算</span>', 'The means: <span class="blu">computation</span>'), { size: 40, w: 700, cls: 'h' });
  const kt2 = tx(gD, 1360, 760, L('“需要动脑子”的智能行为', 'Behavior that takes brainpower'), { size: 40, w: 760, cls: 'h' });
  const bh = L(['感知', '记忆', '推理', '动作'], ['perceive', 'remember', 'reason', 'act']).map((b, i) => scrap(gD, 1360 + (i - 1.5) * L(130, 170), 870, b, { bg: [P.white, P.kraft, P.yel, P.sky][i], size: 30, rot: [-4, 3, -2, 4][i] }));
  slap(kc, at('keys', 0.1)); fadeUp(kt1, at('keys', 0.4)); slap(kb, at('keys', 1.6)); fadeUp(kt2, at('keys', 1.9)); slap(bh, at('keys', 2.4), { stagger: 0.12 });
  sfx('container/card-snap', at('keys', 0.1), 0.35); sfx('container/card-snap', at('keys', 1.6), 0.35);

  const gQ = add(sc, '<div class="abs" style="inset:0"></div>');
  tl.set(gQ, { autoAlpha: 0 }, 0); tl.set(gQ, { autoAlpha: 1 }, at('quiz1', -0.05));
  const qk = strip(gQ, 960, 120, L('想一想：这算人工智能吗？', 'Quick check: is this AI?'), { size: 52, cls: 'red', rot: -1 });
  slide(qk, at('quiz1', 0.05), { dy: -400, dur: 0.4 });
  const thc = card(gQ, 280, 250, 480, 340, { bg: P.white, rot: -2, tape: [[0.5, 0, 3]] });
  const thA = art(thc.inner, 240, 175, 440, 300, theaterSVG(), '0 0 760 570'); animTheater(thA);
  const vc = card(gQ, 1160, 250, 480, 340, { bg: P.white, rot: 2, tape: [[0.5, 0, -3]] });
  const car = sticker(vc.inner, 140, 175, 95, 'car', { bg: P.sky, rot: -4 }), cr = sticker(vc.inner, 340, 175, 95, 'crane', { bg: P.yel, rot: 5 });
  onFrame(t => { car.style.translate = `${(Math.sin(TQ(t) * 1.3) * 12).toFixed(1)}px 0px`; });
  slap(thc, at('quiz1', 0.4)); slap(vc, at('quiz2', 0.3));
  const q1 = tx(gQ, 520, 640, L('希罗的木偶剧院', 'Hero’s puppet theater'), { size: 46, w: 720, cls: 'h' }), q1r = tx(gQ, 520, 710, L('机械实现，没有<span class="hl b">计算</span>', 'Mechanical: no <span class="hl b">computation</span>'), { size: 34, w: 720 });
  const q2 = tx(gQ, 1400, 640, L('汽车行驶、吊车移动吊臂', 'A car driving, a crane lifting'), { size: 46, w: 760, cls: 'h' }), q2r = tx(gQ, 1400, 710, L('简单功能，不算<span class="hl">智能行为</span>', 'Simple functions: not <span class="hl">intelligent behavior</span>'), { size: 34, w: 760 });
  fadeUp([q1, q1r], at('quiz1', 0.7)); fadeUp([q2, q2r], at('quiz2', 0.6)); mark(q(q1r, '.hl'), at('quiz1', 1.4)); mark(q(q2r, '.hl'), at('quiz2', 1.3));
  stampIn(stamp(gQ, 700, 560, L('不算', 'Not AI'), { size: 84, rot: -12 }), at('quiz1', 2.4));
  stampIn(stamp(gQ, 1580, 560, L('不算', 'Not AI'), { size: 84, rot: -10 }), at('quiz2', 2.2));
}

// =====================================================================================
// behavior vs process
// =====================================================================================
{
  const sc = scene('behavior', 'behavior2');
  const k = strip(sc, 960, 110, L('模拟“行为”，而非“过程”', 'Simulate the behavior, not the process'), { size: 50, rot: -1 });
  slide(k, at('behavior', 0.05), { dy: -400, dur: 0.4 });
  const inp = sticker(sc, 480, 410, 95, 'user', { bg: P.kraft, rot: -5 });
  const box = card(sc, 820, 270, 280, 280, { bg: P.ink, tear: true, seed: 41, rot: 3, html: `<div class="tx h" style="left:0;top:40px;width:280px;text-align:center;font-size:170px;line-height:1;color:${P.white};font-family:Oswald;font-weight:700">?</div>` });
  const outc = art(sc, 1440, 410, 220, 220, `${DEFS}<g ${SHD}><circle cx="110" cy="110" r="96" fill="${P.white}"/></g>`);
  const mS = mk(sc); const chk = mpath(mS, 'M1388 412 l38 40 l70 -86', { w: 14 });
  slap(inp, at('behavior', 0.1)); slap(box, at('behavior', 0.3), { s: 1.4 }); slap(outc, at('behavior', 1.2)); draw(chk, at('behavior', 1.4), { dur: 0.35 });
  marrow(mS, 600, 410, 790, 410, at('behavior', 0.7), { bow: -0.1 }); marrow(mS, 1130, 410, 1310, 410, at('behavior', 1.0), { bow: -0.1 });
  const lp = tx(sc, 960, 610, L('智能过程：极为复杂<br>至今未完全了解', 'The intelligent process:<br>very complex, not fully understood'), { size: 34, w: 640, cls: 'type' });
  const lo = tx(sc, 1440, 560, L('<span class="hl">智能行为</span><br>外在表现', '<span class="hl">Intelligent behavior</span><br>what we can see'), { size: 34, w: 520 });
  fadeUp(lo, at('behavior', 1.5)); mark(q(lo, '.hl'), at('behavior', 1.9)); typeOn(lp, at('behavior', 2.8), 30);
  tl.to([lp, lo], { opacity: 0, duration: 0.25 }, endOf('behavior', -0.3));
  sfx('container/card-snap', at('behavior', 0.3), 0.35); sfx('ui/focus', at('behavior', 1.4), 0.35);
  const cp = sticker(sc, 1440, 720, 80, 'device-desktop', { bg: P.sky, rot: 4 });
  const dl = mpath(mS, 'M1440 530 V630', { dash: '14 16', w: 6 });
  slap(cp, at('behavior2', 0.3)); tl.set(dl, { opacity: 0 }, 0); tl.set(dl, { opacity: 1 }, at('behavior2', 0.5));
  const m1 = strip(sc, 1440, 830, L('主流：模拟智能行为', 'Mainstream: simulate the behavior'), { size: 36, cls: 'yel', rot: -1.5 });
  slap(m1, at('behavior2', 1.0), { s: 1.4 });
  const m2 = tx(sc, 800, 700, L('理解智能过程 → <span class="blu">关键启发</span>', 'Understanding the process → <span class="blu">key inspiration</span>'), { size: 38, w: 900 });
  fadeUp(m2, at('behavior2', 3.0));
  sfx('feedback/success-chime', at('behavior2', 1.0), 0.35);
}

// =====================================================================================
// 3 CONCEPTS
// =====================================================================================
{
  const sc = scene('s3', 'c4');
  header(sc, 's3', 3, '区分易混淆的概念', 'Concepts Often Confused with AI');
  const g1 = grp(sc, 'c1', 'c1');
  const t1 = strip(g1, 960, 110, L('“智能”没有绝对标准', 'No fixed standard for “intelligent”'), { size: 54, rot: -1 });
  slide(t1, at('c1', 0.05), { dx: -1500, dur: 0.4 });
  const AX = [390, 770, 1150, 1530], apps = [];
  [['cooker', '电饭锅', 'Rice cooker'], ['calculator', '计算器', 'Calculator'], ['wind', '电吹风', 'Hair dryer'], ['propeller', '电风扇', 'Electric fan']].forEach(([ic, z, e], i) => {
    const s = sticker(g1, AX[i], 400, 100, ic, { bg: P.yel, rot: [-5, 3, -3, 5][i] });
    const l = tx(g1, AX[i], 530, L(z, e), { size: 38, w: 360, cls: 'type' });
    slap(s, at('c1', 0.5 + i * 0.2)); fadeUp(l, at('c1', 0.6 + i * 0.2)); apps.push(s);
  });
  const mC = mk(g1); const sp = [];
  AX.forEach((x, i) => [[-1, -1], [1, -1], [1.1, 0.2]].forEach(([dx, dy], k) => { const p = mpath(mC, rLine(x + dx * 110, 400 + dy * 100, x + dx * 150, 400 + dy * 140, 0.02), { w: 6 }); sp.push(p); draw(p, at('c1', 1.4 + i * 0.1 + k * 0.04), { dur: 0.15 }); }));
  tl.to(sp, { opacity: 0, duration: 0.2 }, at('c1', 2.9));
  const w1 = strip(g1, 960, 640, L('刚发明时：好神奇！', 'When new: amazing!'), { size: 44, cls: 'yel', rot: -2 });
  const w2 = strip(g1, 960, 640, L('如今：习以为常', 'Today: ordinary'), { size: 44, cls: 'paper', rot: 1.5 });
  slap(w1, at('c1', 1.4)); tl.to(w1, { opacity: 0, duration: 0.15 }, at('c1', 2.9)); slap(w2, at('c1', 3.2));
  tl.to(apps, { backgroundColor: P.white, filter: 'grayscale(1) drop-shadow(4px 7px 5px rgba(70,45,15,.3))', duration: 0.3, ease: stopEase(0.3, 'none') }, at('c1', 3.0));
  sfx('magic/sparkle', at('c1', 1.4), 0.35); sfx('container/card-snap', at('c1', 3.2), 0.35);

  const g2 = grp(sc, 'c1b', 'c1b');
  const one = tx(g2, 960, 110, L('人工智能是实现智能机器的<span class="hl">一种</span>方式', 'AI is <span class="hl">one</span> way to build smart machines'), { size: 50, cls: 'h' });
  fadeUp(one, at('c1b', 0.05)); mark(q(one, '.hl'), at('c1b', 0.5));
  const LY = [['机械设计', 'Mechanical design', P.kraft, 560, 760], ['电路控制', 'Circuits', P.sky, 440, 680], ['人工智能（计算）', 'AI (computation)', P.yel, 320, 600]];
  LY.forEach(([z, e, bg, y, w], i) => {
    const c = card(g2, 960 - w / 2, y, w, 150, { bg, tear: true, seed: 50 + i, rot: [1.5, -1.5, 1][i], html: `<div class="tx h" style="left:0;top:${L(44, 40)}px;width:${w}px;text-align:center;font-size:${L(52, 54)}px">${L(z, e)}</div>` });
    slide(c, at('c1b', 0.2 + i * 0.5), { dy: -900, dur: 0.4 }); sfx('impact/drop-thud', at('c1b', 0.55 + i * 0.5), 0.3);
  });
  const hm = strip(g2, 960, 760, L('它有多少人工智能成分？', 'How much AI is inside?'), { size: 46, cls: 'red', rot: -1 });
  slap(hm, at('c1b', 2.8), { s: 1.4 });

  const g3 = grp(sc, 'c2', 'c2');
  const armc = card(g3, 760, 230, 400, 420, { bg: GRID, rot: 1.5, tape: [[0.5, 0, -3]] });
  const arm = art(armc.inner, 200, 210, 400, 420, `<rect x="120" y="340" width="160" height="34" fill="${P.grey}" stroke="${P.ink}" stroke-width="3"/><g class="s1"><rect x="186" y="170" width="28" height="180" fill="${P.kraft}" stroke="${P.ink}" stroke-width="3"/><g><rect x="186" y="60" width="28" height="130" fill="${P.red}" stroke="${P.ink}" stroke-width="3" transform="rotate(50 200 180)"/></g><circle cx="200" cy="180" r="14" fill="${P.ink}"/></g><circle cx="200" cy="345" r="20" fill="${P.ink}"/><circle cx="330" cy="318" r="24" fill="${P.yel}" stroke="${P.ink}" stroke-width="3"/>`);
  const s1g = q(arm, '.s1'); onFrame(t => s1g.setAttribute('transform', `rotate(${(Math.sin(TQ(t) * 1.6) * 14).toFixed(1)} 200 345)`));
  slap(armc, at('c2', 0.1));
  const a1 = strip(g3, 400, 280, L('自动化', 'Automation'), { size: 64, cls: 'blue', rot: -2 }), a1d = tx(g3, 400, 400, L('机械的外在动作<br>可用机械设计实现', 'Physical motion,<br>can be purely mechanical'), { size: 36, w: 560 });
  const a2 = strip(g3, 1520, 280, L('人工智能', 'AI'), { size: 64, cls: 'red', rot: 1.5 }), a2d = tx(g3, 1520, 400, L('模拟智能行为<br>应用远不止机器人', 'Simulates intelligent behavior,<br>far beyond robots'), { size: 36, w: 560 });
  slap(a1, at('c2', 0.4)); fadeUp(a1d, at('c2', 0.6)); slap(a2, at('c2', 1.6)); fadeUp(a2d, at('c2', 1.8));
  const sk = [scrap(g3, 1440, 590, L('规划抓取', 'Plan the grasp'), { bg: P.yel, size: 34, rot: -3 }), scrap(g3, 1620, 650, L('学习抓取', 'Learn the grasp'), { bg: P.white, size: 34, rot: 3 })];
  slap(sk, at('c2', 3.2), { stagger: 0.3 }); sfx('ui/click-soft', at('c2', 3.2), 0.4);

  const g4 = grp(sc, 'c3', 'c3');
  const ven = art(g4, 960, 480, 1000, 520, `<circle cx="380" cy="260" r="230" fill="${P.sky}" style="mix-blend-mode:multiply" ${SHD}/><circle cx="620" cy="260" r="230" fill="${P.pink}" style="mix-blend-mode:multiply"/>${DEFS}`);
  slap(ven, at('c3', 0.1), { s: 1.2 });
  const v1 = tx(g4, 720, L(450, 430), L('机器智能', 'Machine<br>intelligence'), { size: L(50, 40), w: 260, cls: 'h' }), v2 = tx(g4, 1200, L(450, 456), L('人工智能', 'AI'), { size: 50, w: 260, cls: 'h' });
  const vp = sticker(g4, 1200, 380, 50, 'user', { bg: P.white, rot: 4 });
  fadeUp([v1, v2], at('c3', 0.5)); slap(vp, at('c3', 0.8));
  const c3a = tx(g4, 960, 110, L('常常互换使用，但<span class="hl">人工智能更强调模拟人类</span>', 'Often used interchangeably, but <span class="hl">AI stresses copying humans</span>'), { size: 46, cls: 'h' });
  fadeUp(c3a, at('c3', 1.4)); mark(q(c3a, '.hl'), at('c3', 1.9));
  const c3b = tx(g4, 960, 820, L('机器智能：表现得有智能即可', 'Machine intelligence: just act intelligently'), { size: 34, cls: 'type' });
  typeOn(c3b, at('c3', 3.0), 30);

  const g5 = grp(sc, 'c4', 'c4');
  const n1 = tx(g5, 960, 100, L('<span class="blu">互联网</span>（信息流通）与 <span class="tea">大数据</span>（数据的生产、存储与应用）', '<span class="blu">The internet</span> (sharing information) and <span class="tea">big data</span> (making, storing, using data)'), { size: 40, cls: 'h' });
  const n2 = tx(g5, 960, 170, L('本身不是人工智能，却是人工智能生态的重要组成部分', 'are not AI themselves, but key parts of the AI ecosystem'), { size: 34, cls: 'type' });
  fadeUp(n1, at('c4', 0.6)); typeOn(n2, at('c4', 1.2), 34);
  const NP = [[960, 330], [600, 620], [1320, 620]]; const m5 = mk(g5);
  const ai = card(g5, 870, 250, 180, 160, { bg: P.red, tear: true, seed: 61, rot: -3, html: `<div class="tx" style="left:0;top:24px;width:180px;text-align:center;font-family:Oswald;font-weight:700;font-size:96px;line-height:1;color:${P.white}">AI</div>` });
  const nt = sticker(g5, 600, 620, 90, 'world', { bg: P.sky, rot: -4 }), dt = sticker(g5, 1320, 620, 90, 'database', { bg: P.green, rot: 5 });
  const nl = tx(g5, 600, 730, L('互联网', 'Internet'), { size: 36, w: 400, cls: 'type' }), dl = tx(g5, 1320, 730, L('大数据', 'Big data'), { size: 36, w: 400, cls: 'type' });
  slap(ai, at('c4', 0.1)); slap([nt, dt], at('c4', 0.4), { stagger: 0.25 }); fadeUp([nl, dl], at('c4', 0.6));
  string(m5, NP[1], NP[0], at('c4', 1.8)); string(m5, NP[0], NP[2], at('c4', 2.2)); string(m5, NP[1], NP[2], at('c4', 2.6));
  const era = strip(g5, 960, 790, L('协同进步 · 迈入“智能时代”', 'Together: into the “intelligent era”'), { size: 46, cls: 'yel', rot: -1.5 });
  slap(era, at('c4', 4.0), { s: 1.5 });
  sfx('container/card-snap', at('c4', 0.1), 0.35); sfx('feedback/achievement', at('c4', 4.0), 0.35);
}

// =====================================================================================
// 4 FEATURES OF MODERN AI
// =====================================================================================
{
  const sc = scene('s4', 'model');
  header(sc, 's4', 4, '现代人工智能的特征', 'Features of Modern AI');
  const g1 = grp(sc, 'elements', 'elements');
  const it = tx(g1, 960, 110, L('四个要素 <span class="hl">相互作用</span>', 'Four elements <span class="hl">interacting</span>'), { size: 54, cls: 'h' });
  fadeUp(it, at('elements', 0.3)); mark(q(it, '.hl'), at('elements', 0.8));
  const ai = card(g1, 860, 400, 200, 180, { bg: P.red, tear: true, seed: 71, rot: 3, html: `<div class="tx" style="left:0;top:30px;width:200px;text-align:center;font-family:Oswald;font-weight:700;font-size:104px;line-height:1;color:${P.white}">AI</div>` });
  slap(ai, at('elements', 0.1), { s: 1.4 });
  const EP = [[480, 330], [1440, 330], [480, 700], [1440, 700]];
  const m1 = mk(g1);
  [['book', '知识', 'Knowledge', P.white], ['database', '数据', 'Data', P.green], ['binary-tree', '算法', 'Algorithms', P.sky], ['cpu', '算力', 'Computing power', P.yel]].forEach(([ic, z, e, bg], i) => {
    const [x, y] = EP[i], t = at('elements', 0.6 + i * 0.3);
    const s = sticker(g1, x, y, 80, ic, { bg, rot: [-5, 4, 3, -4][i] }), l = tx(g1, x, y + 100, L(z, e), { size: 38, w: 400, cls: 'h' });
    slap(s, t); fadeUp(l, t + 0.15); string(m1, [x + (x < 960 ? 90 : -90), y], [960 + (x < 960 ? -100 : 100), 490], t + 0.2, 0.4);
  });
  sfx('ui/click-soft', at('elements', 0.6), 0.35);

  const g2 = grp(sc, 'eras', 'eras');
  [[540, '早期', 'Early days', '数据、算力匮乏', 'Little data, little computing', '基于知识的方法', 'Knowledge-based methods', P.kraft, 'book', 0.35, -1.5], [1380, '后来', 'Later', '数据、算力丰富', 'Lots of data and computing', '让机器自主学习', 'Machines learn on their own', P.white, 'robot', 1.0, 1.5]].forEach(([x, z, e, dz, de, mz, me, bg, ic, lvl, r], i) => {
    const t = at('eras', 0.2 + i * 2.6);
    const cd = card(g2, x - 330, 170, 660, 620, { bg, tear: true, seed: 80 + i, rot: r });
    const tt = strip(g2, x, 130, L(z, e), { size: 46, cls: i ? 'red' : '', rot: -r });
    const bars = [P.blue, P.teal].map((bc, k) => add(g2, `<div class="abs" style="left:${x - 230 + k * 120}px;top:${520 - 260 * lvl}px;width:90px;height:${260 * lvl}px;background:${bc};border:3px solid ${P.ink}"></div>`));
    const bl = tx(g2, x - 125, 535, L('数据 · 算力', 'Data · Computing'), { size: 26, w: 300, cls: 'type' });
    const bd = sticker(g2, x + 170, 400, 80, ic, { bg: i ? P.sky : P.white, rot: 5 });
    const d1 = tx(g2, x, 610, L(dz, de), { size: 32, w: 600, cls: 'type' }), d2 = tx(g2, x, 670, L(mz, me), { size: 44, w: 620, cls: 'h' });
    slap(cd, t); slide(tt, t + 0.1, { dy: -300, dur: 0.35 });
    tl.set(bars, { scaleY: 0, transformOrigin: '50% 100%' }, 0); to(bars, t + 0.4, { scaleY: 1, duration: 0.6, ease: stopEase(0.6), stagger: 0.15 });
    fadeUp(bl, t + 0.5); slap(bd, t + 0.8); fadeUp([d1, d2], t + 0.9);
  });
  const me = mk(g2); marrow(me, 890, 470, 1030, 470, at('eras', 2.5), { bow: -0.15 });
  sfx('container/card-snap', at('eras', 0.2), 0.35); sfx('container/card-snap', at('eras', 2.8), 0.35);

  const g3 = grp(sc, 'learn', 'learn');
  const lt = tx(g3, 960, 100, L('特征一：<span class="hl">自主学习</span>', 'Feature 1: <span class="hl">autonomous learning</span>'), { size: 56, cls: 'h' });
  fadeUp(lt, at('learn', 0.05)); mark(q(lt, '.hl'), at('learn', 0.5));
  const W = 1300, H = 540, ox = 310, oy = 800;
  const chc = card(g3, ox - 20, oy - H - 20, W + 40, H + 40, { bg: GRID, rot: -0.6, tape: [[0.05, 0.03, -30], [0.95, 0.03, 30]] });
  slap(chc, at('learn', 0.3));
  let dA = '', dB = ''; for (let x = 0; x <= W; x += 10) { dA += (x ? 'L' : 'M') + (ox + x) + ',' + (oy - 290 * (1 - Math.exp(-x / 280))).toFixed(1); dB += (x ? 'L' : 'M') + (ox + x) + ',' + (oy - 500 * Math.pow(x / W, 1.7)).toFixed(1); }
  const ml = mk(g3);
  const lim = mpath(ml, `M${ox},${oy - 330} H${ox + W}`, { col: P.ink, w: 5, dash: '18 14' });
  const pa = mpath(ml, dA, { col: P.grey, w: 9 }), pb = mpath(ml, dB, { w: 11 });
  tl.set(lim, { opacity: 0 }, 0); tl.set(lim, { opacity: 1 }, at('learn', 0.9));
  draw(pa, at('learn', 1.4), { dur: 1.6 }); draw(pb, at('learn', 3.2), { dur: 2.4, ease: 'power1.inOut' });
  const ll = tx(g3, ox + 30, oy - 390, L('人类知识的极限', 'Limit of human knowledge'), { size: 34, w: 600, align: 'left', cls: 'type' });
  const la = tx(g3, ox + W - 30, oy - 230, L('知识灌输', 'Experts feed in knowledge'), { size: 34, w: 600, align: 'right', cls: 'type gry' });
  const lb = strip(g3, ox + W - 300, oy - H + 30, L('机器学习：自主学习', 'Machine learning'), { size: 40, cls: 'red', rot: -2 });
  fadeUp(ll, at('learn', 1.0)); fadeUp(la, at('learn', 2.6)); slap(lb, at('learn', 5.2), { s: 1.5 });
  sfx('magic/sparkle', at('learn', 5.2), 0.4);

  const g4 = grp(sc, 'data', 'data');
  const dt = tx(g4, 960, 100, L('特征二：<span class="hl">大数据驱动</span>', 'Feature 2: <span class="hl">big data</span>'), { size: 56, cls: 'h' });
  fadeUp(dt, at('data', 0.05)); mark(q(dt, '.hl'), at('data', 0.5));
  const br = rng(9), BC = [P.red, P.sky, P.yel, P.kraft, P.teal, P.white, P.pink];
  for (let i = 0; i < 14; i++) { const w = 200 + br() * 70; const b = add(g4, `<div class="abs" style="left:${520 - w / 2 + (br() - 0.5) * 30}px;top:${800 - (i + 1) * 40}px;width:${w}px;height:36px;background:${BC[i % 7]};border:2.5px solid ${P.ink};box-shadow:inset 18px 0 0 rgba(0,0,0,.12)"></div>`); tilt(b, (br() - 0.5) * 4); slide(b, at('data', 0.6 + i * 0.12), { dy: -700, dur: 0.3 }); }
  const n0 = tx(g4, 1240, 250, L('ChatGPT（2022年底）的训练文本，相当于', 'ChatGPT (late 2022): its training text equals about'), { size: L(32, 27), w: 900, cls: 'type' });
  const n = tx(g4, 1240, 300, '0', { size: 170, w: 900, cls: 'red', col: P.red });
  n.style.fontFamily = 'Oswald'; n.style.fontWeight = 700;
  const n2 = tx(g4, 1240, 520, L('本《红楼梦》', 'copies of <i>Dream of the Red Chamber</i>'), { size: 48, w: 900, cls: 'h' });
  const n3 = scrap(g4, 1240, 650, L('数据来源：本教材', 'Figure as given in the textbook'), { bg: P.white, size: 26, rot: -2, cls: 'type' });
  typeOn(n0, at('data', 0.5), 34); slap(n, at('data', 0.9)); fadeUp(n2, at('data', 1.4)); slap(n3, at('data', 3.6));
  onFrame(t => { n.textContent = Math.round(1750000 * ease.inout(prog(TQ(t), at('data', 1.0), 2.6))).toLocaleString('en-US'); });
  sfx('progress/loading-tick', at('data', 0.9), 0.3); sfx('container/card-snap', at('data', 3.6), 0.35);

  const g5 = grp(sc, 'model', 'model');
  const mt = tx(g5, 960, 100, L('特征三：<span class="hl">模型与程序分离</span>', 'Feature 3: <span class="hl">model and program are separate</span>'), { size: 56, cls: 'h' });
  fadeUp(mt, at('model', 0.05)); mark(q(mt, '.hl'), at('model', 0.5));
  const pg = card(g5, 300, 240, 360, 440, { bg: LINED, rot: -3, tape: [[0.5, 0, 2]] });
  slap(pg, at('model', 0.5));
  const mm = mk(g5); const x1 = mpath(mm, 'M380 380 L580 580', { w: 12 }), x2 = mpath(mm, 'M580 380 L380 580', { w: 12 });
  draw(x1, at('model', 1.0), { dur: 0.25 }); draw(x2, at('model', 1.25), { dur: 0.25 });
  const sl = tx(g5, 480, 720, L('程序：不必为每一步编写指令', 'Program: no need to code every step'), { size: 36, w: 700 });
  fadeUp(sl, at('model', 0.9));
  const nwc = card(g5, 1000, 220, 680, 480, { bg: GRID, rot: 1.5, tape: [[0.5, 0, -2]] });
  const Ls = [4, 6, 6, 3], NX = [90, 260, 430, 600]; let nn = '', ee = '';
  const pts = Ls.map((k, li) => Array.from({ length: k }, (_, i) => [NX[li], 240 + (i - (k - 1) / 2) * 66]));
  for (let li = 0; li < 3; li++) pts[li].forEach(a => pts[li + 1].forEach(b => { ee += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${P.ink}" stroke-width="1.6" opacity=".55"/>`; }));
  pts.forEach((ly, li) => ly.forEach(p => { nn += `<circle class="nd" data-l="${li}" cx="${p[0]}" cy="${p[1]}" r="22" fill="${P.white}" stroke="${P.ink}" stroke-width="3.5"/>`; }));
  const nw = art(nwc.inner, 340, 240, 680, 480, ee + nn);
  slap(nwc, at('model', 1.8));
  const nds = qa(nw, '.nd'); const ph2 = nds.map((_, i) => (i * 0.37) % 1);
  onFrame(t => { const p = TQ(t) - at('model', 2.6); nds.forEach((c, i) => { const li = +c.dataset.l; const a = p > 0 ? 0.5 + 0.5 * Math.sin((p - li * 0.35) * 3 + ph2[i] * 6) : 0; c.setAttribute('fill', a > 0.6 ? P.red : P.white); }); });
  const nl = tx(g5, 1340, 740, L('模型（神经网络）：<span class="hl">存储知识，自主决策</span>', 'Model (neural network): <span class="hl">stores knowledge, decides</span>'), { size: 36, w: 900 });
  fadeUp(nl, at('model', 2.8)); mark(q(nl, '.hl'), at('model', 3.3));
  sfx('magic/ai-process', at('model', 2.6), 0.3);
}

// =====================================================================================
// 5 APPLICATIONS AND IMPACT
// =====================================================================================
{
  const sc = scene('s5', 'risks');
  header(sc, 's5', 5, '人工智能的应用与影响', 'Applications and Impact');
  const g1 = grp(sc, 'apps1', 'apps1');
  const t1 = strip(g1, 960, 130, L('传统人工智能领域', 'Everyday AI'), { size: 60, rot: -1 }); slide(t1, at('apps1', 0.05), { dx: -1500, dur: 0.4 });
  [['face-id', '刷脸支付', 'Face payment', P.sky], ['microphone', '语音助手', 'Voice assistants', P.yel], ['thumb-up', '推荐系统', 'Recommendations', P.pink], ['steering-wheel', '自动驾驶', 'Self-driving', P.white], ['robot', '送餐机器人', 'Delivery robots', P.kraft]].forEach(([ic, z, e, bg], i) => {
    const s = sticker(g1, 280 + i * 340, 440, 100, ic, { bg, rot: [-5, 4, -3, 5, -4][i] }); const l = tx(g1, 280 + i * 340, 580, L(z, e), { size: L(36, 31), w: 340, cls: 'type' });
    slap(s, at('apps1', 0.3 + i * 0.25)); fadeUp(l, at('apps1', 0.45 + i * 0.25));
  });
  sfx('ui/click-soft', at('apps1', 0.3), 0.35);
  const g2 = grp(sc, 'apps2', 'apps2');
  const t2 = tx(g2, 960, 100, L('学科<span class="hl">交叉融合</span>', 'AI <span class="hl">across disciplines</span>'), { size: 56, cls: 'h' }); fadeUp(t2, at('apps2', 0.05)); mark(q(t2, '.hl'), at('apps2', 0.5));
  const hub = card(g2, 870, 450, 180, 160, { bg: P.red, tear: true, seed: 91, rot: -3, html: `<div class="tx" style="left:0;top:24px;width:180px;text-align:center;font-family:Oswald;font-weight:700;font-size:96px;line-height:1;color:${P.white}">AI</div>` });
  slap(hub, at('apps2', 0.2), { s: 1.4 });
  const m2 = mk(g2);
  [['stethoscope', '医疗健康', 'Medicine', P.pink], ['telescope', '天文学', 'Astronomy', P.sky], ['chart-line', '金融分析', 'Finance', P.yel], ['traffic-lights', '城市交通', 'City traffic', P.white], ['school', '教育教学', 'Education', P.kraft]].forEach(([ic, z, e, bg], i) => {
    const a = -Math.PI / 2 + i * Math.PI * 2 / 5, x = 960 + Math.cos(a) * 560, y = 540 + Math.sin(a) * 270 + (i === 0 ? 20 : 0);
    const s = sticker(g2, x, y, 64, ic, { bg, rot: [-4, 5, -3, 4, -5][i] }), l = tx(g2, x, y + 72, L(z, e), { size: 32, w: 300, cls: 'type' });
    slap(s, at('apps2', 0.6 + i * 0.25)); fadeUp(l, at('apps2', 0.7 + i * 0.25));
    const dx = 960 - x, dy = 530 - y, d = Math.hypot(dx, dy); string(m2, i === 0 ? [x, y + 116] : [x + dx / d * 74, y + dy / d * 74], i === 0 ? [960, 444] : [960 - dx / d * 110, 530 - dy / d * 90], at('apps2', 0.8 + i * 0.25), 0.4);
  });
  sfx('ui/click-soft', at('apps2', 0.6), 0.35);

  const g3 = grp(sc, 'alphafold', 'alphafold');
  const af = strip(g3, 480, 150, 'AlphaFold', { size: 84, rot: -1.5 });
  const af2 = tx(g3, 480, 270, L('氨基酸序列 → 蛋白质三维结构', 'Amino acid sequence → 3D protein structure'), { size: L(34, 28), w: 800, cls: 'type' });
  slide(af, at('alphafold', 0.05), { dx: -1000, dur: 0.4 }); typeOn(af2, at('alphafold', 0.4), 34);
  const N = 22, BCOL = [P.red, P.yel, P.teal, P.sky, P.kraft, P.pink, P.blue];
  const chain = art(g3, 480, 500, 800, 360, `<path class="ch" d="" stroke="${P.ink}" stroke-width="5" fill="none" stroke-linecap="round"/>${Array.from({ length: N }, (_, i) => `<circle class="bd" r="17" fill="${BCOL[(i * 3) % 7]}" stroke="${P.ink}" stroke-width="3"/>`).join('')}`);
  slap(chain, at('alphafold', 0.3));
  const bds = qa(chain, '.bd'), chp = q(chain, '.ch');
  const fold = i => { const a = i / N * Math.PI * 4; const r = 50 + 100 * Math.sin(i / N * Math.PI); return [400 + Math.cos(a) * r * 1.3, 180 + Math.sin(a) * r * 0.9]; };
  onFrame(t => { const u = TQ(t), p = ease.inout(prog(u, at('alphafold', 1.2), 2.4)); let d = ''; bds.forEach((b, i) => { const sx = 40 + i * (720 / (N - 1)), sy = 180 + Math.sin(i * 0.9 + u * 3) * 10 * (1 - p); const [fx, fy] = fold(i); const x = lerp(sx, fx, p), y = lerp(sy, fy, p); b.setAttribute('cx', x.toFixed(1)); b.setAttribute('cy', y.toFixed(1)); d += (i ? 'L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1); }); chp.setAttribute('d', d); });
  const im = photo(g3, 'alphafold.jpg', 960, 170, 840, 452, { rot: 1.5, color: true, tape: [[0.1, 0.02, -30], [0.9, 0.02, 30]] });
  slap(im, at('alphafold', 1.6));
  cap(g3, 970, 670, 840, L('图1.1.4　氨基酸串折叠成蛋白质的三维结构　© Johan Jarnestad / 瑞典皇家科学院', 'Fig. 1.1.4  A string of amino acids folds into a 3D protein.  © Johan Jarnestad / The Royal Swedish Academy of Sciences'));
  const medal = art(g3, 230, 790, 130, 160, `${DEFS}<g ${SHD}><path d="M40 0 L62 56 L84 0Z" fill="${P.red}" stroke="${P.ink}" stroke-width="2"/><path d="M28 0 L52 64 L40 70Z M96 0 L72 64 L84 70Z" fill="${P.blue}" stroke="${P.ink}" stroke-width="2"/><circle cx="62" cy="108" r="46" fill="${P.gold}" stroke="${P.ink}" stroke-width="3"/><circle cx="62" cy="108" r="32" fill="none" stroke="${P.ink}" stroke-width="2" stroke-dasharray="4 5"/></g>`);
  const nb = tx(g3, 320, 720, L('2024年<span class="hl">诺贝尔化学奖</span>', '2024 <span class="hl">Nobel Prize in Chemistry</span>'), { size: L(42, 36), w: 640, align: 'left', cls: 'h' });
  const nb2 = tx(g3, 320, 780, L('授予戴密斯·哈萨比斯与约翰·江珀，<br>表彰其蛋白质结构预测', 'Shared by Demis Hassabis and John Jumper<br>for protein structure prediction'), { size: L(26, 23), w: L(620, 680), align: 'left', cls: 'type' });
  slap(medal, at('alphafold', 3.8)); fadeUp([nb, nb2], at('alphafold', 4.0)); mark(q(nb, '.hl'), at('alphafold', 4.4));
  sfx('container/card-snap', at('alphafold', 1.6), 0.35); sfx('feedback/achievement', at('alphafold', 3.9), 0.35);

  const g4 = grp(sc, 'risks', 'risks');
  const rt = strip(g4, 960, 130, L('也要重视潜在风险', 'Mind the risks'), { size: 60, cls: 'red', rot: -1 }); slide(rt, at('risks', 0.05), { dx: 1500, dur: 0.4 });
  [['lock-open', '隐私泄露', 'Privacy leaks'], ['mask', '信息伪造', 'Fake information'], ['briefcase', '冲击传统岗位', 'Impact on jobs']].forEach(([ic, z, e], i) => {
    const x = 500 + i * 460;
    const tri = art(g4, x, 450, 280, 250, `${DEFS}<g ${SHD}><path d="M140 18 L262 230 H18Z" fill="${P.yel}" stroke="${P.ink}" stroke-width="6" stroke-linejoin="round"/></g>`);
    tilt(tri, [-4, 3, -2][i]);
    const b = add(g4, `<div class="abs" style="left:${x - 48}px;top:445px;width:96px;height:96px">${icon(ic)}</div>`); const s = b.firstElementChild; s.setAttribute('width', 96); s.setAttribute('height', 96); s.style.stroke = P.ink; s.setAttribute('stroke-width', 2);
    const l = tx(g4, x, 620, L(z, e), { size: 46, w: 440, cls: 'h' });
    slap([tri, b], at('risks', 0.5 + i * 0.4), { stagger: 0.02 }); fadeUp(l, at('risks', 0.7 + i * 0.4));
  });
  sfx('feedback/error-tone', at('risks', 0.5), 0.25);
}

// =====================================================================================
// 6 HOW TO LEARN AI: a notebook checklist
// =====================================================================================
{
  const sc = scene('s6', 'tips');
  header(sc, 's6', 6, '如何学习人工智能', 'How to Learn AI');
  const tips = [['打好基础', 'Build foundations', '数学功底与相关学科', 'Math and related subjects'], ['关注核心概念', 'Grasp core ideas', '机器学习、人工神经网络', 'Machine learning, neural networks'], ['动手实践', 'Practice hands-on', '小项目、小实验', 'Small projects and experiments'], ['关注前沿', 'Follow new advances', '养成主动了解的习惯', 'Make it a habit'], ['讨论与交流', 'Discuss and share', '小组协作，激发思路', 'Team up, spark ideas']];
  const nb = card(sc, 330, 120, 1260, 780, { bg: LINED, rot: -1, tape: [[0.12, 0.01, -25], [0.88, 0.01, 25]] });
  slide(nb, at('tips', -0.2), { dy: 1000, dur: 0.4 });
  const mT = mk(nb.inner);
  mT.setAttribute('viewBox', '0 0 1260 780'); mT.style.width = '1260px'; mT.style.height = '780px';
  tips.forEach(([z, e, dz, de], i) => {
    const t = at('tips', 0.2 + i * 0.95), y = 70 + i * 136;
    const box = add(nb.inner, `<div class="abs" style="left:130px;top:${y + 8}px;width:56px;height:56px;border:4px solid ${P.ink}"></div>`);
    const nm = add(nb.inner, `<div class="tx h" style="left:230px;top:${y - 4}px;width:980px;font-size:${L(50, 46)}px">${L(z, e)}</div>`);
    const ds = add(nb.inner, `<div class="tx type" style="left:232px;top:${y + 62}px;width:980px;font-size:${L(28, 27)}px;color:${P.ink2}">${L(dz, de)}</div>`);
    fadeUp([box, nm], t, { y: 0, dur: 0.15 }); typeOn(ds, t + 0.25, 34);
    const ck = mpath(mT, `M${140},${y + 34} l18 22 l40 -52`, { w: 9 }); draw(ck, t + 0.45, { dur: 0.25 });
    sfx('ui/click', t + 0.5, 0.3);
  });
}

// =====================================================================================
// 7 SUMMARY
// =====================================================================================
{
  const sc = scene('s7', 'end');
  header(sc, 's7', 7, '总结', 'Summary');
  const g1 = grp(sc, 'sum', 'sum');
  const dc = card(g1, 210, 230, 1500, 360, { bg: P.white, rot: 0.8, tape: [[0.06, 0.05, -35], [0.94, 0.05, 35]], html: `
    <div class="tx h" style="left:40px;top:${L(80, 90)}px;width:1420px;text-align:center;font-size:${L(76, 64)}px;line-height:1.3">${L('人工智能是一门运用<span class="hl b">计算机</span><br><span class="hl">模拟人类智能行为</span>的科学', 'AI is the science of using <span class="hl b">computers</span><br>to <span class="hl">simulate human intelligent behavior</span>')}</div>` });
  slide(dc, at('sum', 0.05), { dy: 900, dur: 0.45 }); mark(qa(dc, '.hl'), at('sum', 0.8), 0.6);
  sfx('transition/swipe-horizontal', at('sum', 0.05), 0.4);
  const g2 = grp(sc, 'unique', 'unique');
  [['target-arrow', '独特的研究目标', 'A unique goal', '实现类似人的智能机器', 'Build human-like intelligent machines', P.pink, -2], ['device-desktop', '独特的实现工具', 'A unique tool', '计算机', 'The computer', P.sky, 1.5], ['books', '独特的方法论', 'A unique method', '融合知识与数据，<br>通过学习获取技能', 'Combine knowledge and data; learn skills from them', P.yel, -1]].forEach(([ic, z, e, dz, de, bg, r], i) => {
    const x = 400 + i * 560, t = at('unique', 0.3 + i * 0.8);
    const c = card(g2, x - 250, 200, 500, 560, { bg: P.white, tear: true, seed: 100 + i, rot: r });
    const s = sticker(g2, x, 360, 100, ic, { bg, rot: -r * 2 });
    const n = tx(g2, x, 500, L(z, e), { size: 46, w: 480, cls: 'h' }); const dd = tx(g2, x, 580, L(dz, de), { size: L(30, 32), w: 470, cls: 'type' });
    slap([c, s], t, { stagger: 0.08 }); fadeUp([n, dd], t + 0.2); sfx('container/card-snap', t, 0.3);
  });
  const g3 = grp(sc, 'end', 'end');
  const e1 = tx(g3, 960, 260, L('现代社会的<span class="hl">“基础工具”</span>之一', 'One of the <span class="hl">basic tools</span> of modern society'), { size: 80, cls: 'h' });
  const e2 = strip(g3, 960, 440, L('下一节　人类智能的起源', 'Next lesson: The Origins of Human Intelligence'), { size: 40, rot: -1.5 });
  const ws = sticker(g3, 960, 760, 150, 'world', { bg: P.sky, rot: 6 });
  fadeUp(e1, at('end', 0.6)); mark(q(e1, '.hl'), at('end', 1.2)); slide(e2, at('end', 2.2), { dx: -1500, dur: 0.4 }); slap(ws, at('end', 0.2), { s: 1.5 });
  onFrame(t => { ws.style.rotate = `${(TQ(t) * 8 % 360).toFixed(1)}deg`; });
  sfx('impact/logo-reveal', at('end', 0.6), 0.45);
}
