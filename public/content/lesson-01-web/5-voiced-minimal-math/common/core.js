// Shared, style-agnostic timeline core. Each style supplies its own scenes.js, CSS and per-frame decor.
// window.__seek(t) renders the frame at time t (seconds); both languages share one timeline.
const LANG = new URLSearchParams(location.search).get('lang') || 'zh';
document.documentElement.classList.add('lang-' + LANG);
const L = (zh, en) => (LANG === 'zh' ? zh : en);

// ---------- timing (identical rules to lesson-01 so every audition runs the same length) ----------
const RZ = 6.2, RE = 15.5, PAD = 1.05, LEAD = 0.5;
// Voiced version: window.VOICE_DURS = {zh: {beatId: seconds}, en: {...}} from the narration files (voice.js).
const VOICE = (window.VOICE_DURS || {})[LANG] || null;
const VLEAD = { _: 0.25, title: 1.2 }, VGAP = 0.6;
const BT = {}, BD = {};
{
  let t = LEAD;
  for (const b of BEATS) {
    const need = Math.max((b.zh || '').length / RZ, (b.en || '').length / RE) + PAD;
    b.start = t; b.dur = Math.max(b.min || 0, b.zh ? need : 0);
    const vd = VOICE && VOICE[b.id];  // narration: the beat lasts until its line ends, plus a breath
    if (vd) { b.vt = b.start + (VLEAD[b.id] || VLEAD._); b.dur = Math.max(b.dur, b.vt - b.start + vd + VGAP); }
    BT[b.id] = b.start; BD[b.id] = b.dur;
    t += b.dur;
  }
  window.TOTAL = t + 0.6;
}
const at = (id, off = 0) => BT[id] + off;
const endOf = (id, off = 0) => BT[id] + BD[id] + off;

// ---------- timeline + helpers ----------
const tl = gsap.timeline({ paused: true });
const FRAMES = [];
const CUES = [];
const onFrame = fn => FRAMES.push(fn);
const sfx = (name, t, gain = 1) => CUES.push({ name, t: +t.toFixed(3), gain });

const SCENES = document.getElementById('scenes');
function h(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild; }
function add(parent, html, style) { const e = h(html); if (style) Object.assign(e.style, style); parent.appendChild(e); return e; }
function icon(name) { return ICONS[name] || ''; }
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, x) => a + (b - a) * x;
const ease = {
  out: x => 1 - Math.pow(1 - x, 3), expo: x => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)),
  inout: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
  smooth: x => x * x * (3 - 2 * x),
  back: x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
};
const prog = (t, a, d) => clamp((t - a) / d);
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function inn(els, time, o = {}) {
  const { y = 34, x = 0, s = 1, r = 0, dur = 0.9, stagger = 0.09, ease: e = 'expo.out', blur = 0, origin } = o;
  tl.set(els, Object.assign({ opacity: 0, y, x, scale: s, rotation: r, filter: blur ? `blur(${blur}px)` : 'none' }, origin ? { transformOrigin: origin } : {}), 0);
  tl.to(els, { opacity: 1, y: 0, x: 0, scale: 1, rotation: 0, filter: blur ? 'blur(0px)' : 'none', duration: dur, stagger, ease: e }, time);
}
function out(els, time, o = {}) {
  const { y = -24, dur = 0.5, x = 0, s = 1 } = o;
  tl.to(els, { opacity: 0, y, x, scale: s, duration: dur, ease: 'power2.in', stagger: 0 }, time);
}
function to(els, time, props) { tl.to(els, Object.assign({ duration: 0.8, ease: 'expo.out' }, props), time); }
function set(els, time, props) { tl.set(els, props, time); }

// SVG stroke "draw-on": every element gets dasharray = its length, dashoffset animates to 0.
function draw(els, time, o = {}) {
  const { dur = 1.0, stagger = 0.08, ease: e = 'power2.inOut', len } = o;
  const arr = (els instanceof Element) ? [els] : [...els];
  arr.forEach(el => {
    const l = len || (el.getTotalLength ? Math.ceil(el.getTotalLength()) + 2 : 3000);
    el.style.strokeDasharray = l + ' ' + l;
    tl.set(el, { strokeDashoffset: l }, 0);
  });
  tl.to(arr, { strokeDashoffset: 0, duration: dur, stagger, ease: e }, time);
}

// scene container spanning beats [from..to]
function scene(from, toId, o = {}) {
  const { fadeIn = 0.5, fadeOut = 0.45, cls = '' } = o;
  const el = add(SCENES, `<div class="scene ${cls}"></div>`);
  const a = BT[from], b = endOf(toId);
  el.__a = a; el.__b = b;
  tl.set(el, { opacity: 0, visibility: 'hidden' }, 0);
  tl.set(el, { visibility: 'visible' }, Math.max(0, a - 0.16));
  tl.to(el, { opacity: 1, duration: fadeIn, ease: 'power1.out' }, Math.max(0, a - 0.15));
  tl.to(el, { opacity: 0, duration: fadeOut, ease: 'power1.in' }, b - fadeOut + 0.05);
  tl.set(el, { visibility: 'hidden' }, b + 0.06);
  return el;
}

// ---------- subtitles (styling lives in each style's CSS) ----------
const subEl = document.getElementById('subtext');
const subBox = document.getElementById('subs');
function renderSubs(t) {
  let txt = '', op = 0;
  for (const b of BEATS) {
    const s = LANG === 'zh' ? b.zh : b.en;
    if (!s) continue;
    const a = b.start + 0.12, e = b.start + b.dur - 0.12;
    if (t >= a && t < e) { txt = s; op = Math.min(prog(t, a, 0.22), 1 - prog(t, e - 0.2, 0.2)); break; }
  }
  if (subEl.__t !== txt) { subEl.textContent = txt; subEl.__t = txt; }
  subBox.style.opacity = op.toFixed(3);
}

const DECOR = [];  // style-specific per-frame painters: fn(t)
window.__seek = t => {
  tl.seek(t, true);
  for (const f of FRAMES) f(t);
  for (const f of DECOR) f(t);
  renderSubs(t);
};
window.__info = () => ({ total: TOTAL, cues: CUES, beats: BEATS.map(b => ({ id: b.id, start: b.start, dur: b.dur })), voice: BEATS.filter(b => b.vt != null).map(b => ({ id: b.id, t: +b.vt.toFixed(3) })) });
