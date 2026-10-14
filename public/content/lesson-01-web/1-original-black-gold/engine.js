// Deterministic, seekable timeline engine. window.__seek(t) renders the frame at time t (seconds).
const LANG = new URLSearchParams(location.search).get('lang') || 'zh';
document.documentElement.classList.add('lang-' + LANG);
const L = (zh, en) => (LANG === 'zh' ? zh : en);

// ---------- timing (shared by both languages so the two videos stay in sync) ----------
const RZ = 6.2, RE = 15.5, PAD = 1.05, LEAD = 0.5;
const BT = {}, BD = {};
{
  let t = LEAD;
  for (const b of BEATS) {
    const need = Math.max((b.zh || '').length / RZ, (b.en || '').length / RE) + PAD;
    b.start = t; b.dur = Math.max(b.min || 0, b.zh ? need : 0);
    BT[b.id] = b.start; BD[b.id] = b.dur;
    t += b.dur;
  }
  window.TOTAL = t + 0.6;
}
const at = (id, off = 0) => BT[id] + off;
const endOf = (id, off = 0) => BT[id] + BD[id] + off;

// ---------- timeline + helpers ----------
const tl = gsap.timeline({ paused: true });
const FRAMES = [];          // per-frame pure updaters: fn(t)
const CUES = [];            // sound effect cues
const onFrame = fn => FRAMES.push(fn);
const sfx = (name, t, gain = 1) => CUES.push({ name, t: +t.toFixed(3), gain });

const SCENES = document.getElementById('scenes');
function h(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild; }
function add(parent, html, style) { const e = h(html); if (style) Object.assign(e.style, style); parent.appendChild(e); return e; }
function icon(name) { return ICONS[name] || ''; }
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = { out: x => 1 - Math.pow(1 - x, 3), expo: x => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)), inout: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2 };
const prog = (t, a, d) => clamp((t - a) / d);

// reveal / hide
function inn(els, time, o = {}) {
  const { y = 34, x = 0, s = 1, dur = 0.9, stagger = 0.09, ease: e = 'expo.out', blur = 0 } = o;
  tl.set(els, { opacity: 0, y, x, scale: s, filter: blur ? `blur(${blur}px)` : 'blur(0px)' }, 0);
  tl.to(els, { opacity: 1, y: 0, x: 0, scale: 1, filter: 'blur(0px)', duration: dur, stagger, ease: e }, time);
}
function out(els, time, o = {}) {
  const { y = -24, dur = 0.5, x = 0 } = o;
  tl.to(els, { opacity: 0, y, x, duration: dur, ease: 'power2.in', stagger: 0 }, time);
}
function to(els, time, props) { tl.to(els, Object.assign({ duration: 0.8, ease: 'expo.out' }, props), time); }

// scene container spanning beats [from..to]
function scene(from, toId) {
  const el = add(SCENES, '<div class="scene"></div>');
  const a = BT[from], b = endOf(toId);
  tl.set(el, { opacity: 0 }, 0);
  tl.to(el, { opacity: 1, duration: 0.5, ease: 'power1.out' }, Math.max(0, a - 0.15));
  tl.to(el, { opacity: 0, duration: 0.45, ease: 'power1.in' }, b - 0.4);
  return el;
}

// section header: big centered on its beat, then collapses into a small top-left title
const SECTIONS = [];
function section(sc, beatId, num, zh, en, lastBeat) {
  const big = add(sc, `<div class="sec-big"><div class="sec-num">${num}</div><div class="sec-title serif gold">${L(zh, en)}</div></div>`);
  const small = add(sc, `<div class="sec-small"><span class="n">${num}</span><span class="t serif gold">${L(zh, en)}</span></div>`);
  const t0 = at(beatId);
  inn(big.children[0], t0 + 0.05, { y: 0, s: 0.9, dur: 1.2, blur: 12 });
  inn(big.children[1], t0 + 0.35, { y: 40, dur: 1.1 });
  out(big, endOf(beatId, -0.35), { y: -40, dur: 0.45 });
  inn(small, endOf(beatId, -0.05), { y: 16, x: -10, dur: 0.8 });
  sfx('transition/whoosh', t0 + 0.02, 0.55);
  SECTIONS.push({ t: t0, label: `${num}  ${L(zh, en)}` });
  return small;
}

// ---------- subtitles ----------
const subEl = document.getElementById('subtext');
function renderSubs(t) {
  let txt = '', op = 0;
  for (const b of BEATS) {
    const s = LANG === 'zh' ? b.zh : b.en;
    if (!s) continue;
    const a = b.start + 0.12, e = b.start + b.dur - 0.12;
    if (t >= a && t < e) { txt = s; op = Math.min(prog(t, a, 0.22), 1 - prog(t, e - 0.2, 0.2)); break; }
  }
  if (subEl.__t !== txt) { subEl.textContent = txt; subEl.__t = txt; }
  subEl.style.opacity = op.toFixed(3);
}

// ---------- chrome ----------
const chromeL = document.getElementById('chrome-l'), chromeR = document.getElementById('chrome-r');
chromeL.innerHTML = L('第一章 人工智能概述<span class="dot"></span>第一节 什么是人工智能', 'Chapter 1 · Introduction to AI<span class="dot"></span>Lesson 1 · What Is AI?');
const progEl = document.getElementById('progress');
function renderChrome(t) {
  let lab = '';
  for (const s of SECTIONS) if (t >= s.t) lab = s.label;
  if (chromeR.__t !== lab) { chromeR.textContent = lab; chromeR.__t = lab; }
  progEl.style.width = (100 * t / TOTAL).toFixed(3) + '%';
  const vis = clamp((t - (BEATS[1].start - 0.3)) / 0.6);   // hide chrome during the title card
  document.getElementById('chrome-top').style.opacity = vis;
}

// ---------- background dust (pure function of t) ----------
const dust = document.getElementById('dust').getContext('2d');
const P = [];
{ let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 70; i++) P.push({ x: r() * 1920, y: r() * 1080, r: 0.6 + r() * 1.8, v: 6 + r() * 14, ph: r() * 6.28, a: 0.05 + r() * 0.22 }); }
function renderDust(t) {
  dust.clearRect(0, 0, 1920, 1080);
  for (const p of P) {
    const y = ((p.y - p.v * t) % 1080 + 1080) % 1080;
    const x = p.x + Math.sin(t * 0.3 + p.ph) * 18;
    const a = p.a * (0.6 + 0.4 * Math.sin(t * 0.8 + p.ph));
    dust.fillStyle = `rgba(232,200,120,${a.toFixed(3)})`;
    dust.beginPath(); dust.arc(x, y, p.r, 0, 6.283); dust.fill();
  }
}

window.__seek = t => {
  tl.seek(t, true);
  for (const f of FRAMES) f(t);
  renderSubs(t); renderChrome(t); renderDust(t);
};
window.__info = () => ({ total: TOTAL, cues: CUES, beats: BEATS.map(b => ({ id: b.id, start: b.start, dur: b.dur })) });
