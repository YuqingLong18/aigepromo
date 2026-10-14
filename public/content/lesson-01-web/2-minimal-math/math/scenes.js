// Audition B: "minimal math" explainer look (3Blue1Brown-like): near-black canvas, thin strokes that draw on,
// text that is written stroke-first then filled, graphs, number lines and node diagrams. Keyed to beats.js.

const C = { white: '#ECECEC', grey: '#8a8a8a', dim: '#4a4a4a', blue: '#58C4DD', teal: '#5CD0B3', green: '#83C167',
  yellow: '#F7D96F', gold: '#F0AC5F', red: '#FC6255', purple: '#9A72AC', pink: '#D147BD' };
const NS = 'http://www.w3.org/2000/svg';
const FONT = L('Noto Serif SC', 'STIX Two Text');
const LAYOUT = [];
function runLayout() { for (const f of LAYOUT) f(); }

// ---------------------------------------------------------------- text that "writes" itself
// markup: "{y:word}" colours a run (keys of C). Lines split on "\n".
function parse(str, base) {
  const out = []; const re = /\{(\w+):([^}]*)\}/g; let m, last = 0;
  while ((m = re.exec(str))) {
    for (const ch of str.slice(last, m.index)) out.push({ ch, col: base });
    for (const ch of m[2]) out.push({ ch, col: C[m[1]] || m[1] });
    last = re.lastIndex;
  }
  for (const ch of str.slice(last)) out.push({ ch, col: base });
  return out;
}
const isCJK = ch => ch.charCodeAt(0) > 0x2e80;
function writeChars(chars, t, dur, size) {
  const n = chars.length; if (!n) return;
  const per = Math.min(0.85, Math.max(0.35, dur * 0.55));
  const lag = n > 1 ? (dur - per) / (n - 1) : 0;
  chars.forEach((c, k) => {
    const Ld = Math.round(size * (isCJK(c.textContent) ? 7 : 5));
    c.style.strokeDasharray = Ld + ' ' + Ld;
    tl.set(c, { strokeDashoffset: Ld, fillOpacity: 0, strokeOpacity: 0 }, 0);
    tl.set(c, { strokeOpacity: 1 }, t + k * lag);
    tl.to(c, { strokeDashoffset: 0, duration: per, ease: 'power1.inOut' }, t + k * lag);
    tl.set(c, { strokeDasharray: 'none' }, t + k * lag + per + 0.01);
    tl.to(c, { fillOpacity: 1, duration: per * 0.6, ease: 'power1.in' }, t + k * lag + per * 0.5);
  });
}
// T(parent, x, y, str, {size, col, weight, align, lh, w: writeTime, wd: writeDur, fade: fadeInTime})
function T(parent, x, y, str, o = {}) {
  const { size = 44, col = C.white, weight = 500, align = 'left', lh = 1.38, sw = size > 70 ? 1.6 : 1.1 } = o;
  const plain = str.replace(/\{\w+:([^}]*)\}/g, '$1');
  const el = add(parent, `<div class="mt" style="left:${x}px;top:${y}px"><span class="warm" style="font:${weight} ${size}px '${FONT}'">${plain.replace(/\n/g, ' ')}</span></div>`);
  gsap.set(el, { xPercent: align === 'center' ? -50 : align === 'right' ? -100 : 0 });
  const hd = { el, chars: [], w: 0, h: 0, x, y, align, size, pending: [] };
  hd.after = fn => hd.pending.push(fn);
  LAYOUT.push(() => {
    const svg = document.createElementNS(NS, 'svg'); el.appendChild(svg);
    const lines = str.split('\n').map(s => parse(s, col));
    const lineH = size * lh; let maxW = 0; const rows = [];
    for (const cs of lines) {
      const t = document.createElementNS(NS, 'text');
      t.setAttribute('font-size', size); t.setAttribute('font-family', FONT); t.setAttribute('font-weight', weight); t.style.whiteSpace = 'pre';
      t.textContent = cs.map(c => c.ch).join(''); svg.appendChild(t);
      const w = cs.length ? t.getComputedTextLength() : 0;
      const xs = cs.map((c, k) => t.getStartPositionOfChar(k).x);
      svg.removeChild(t); rows.push({ cs, xs, w }); maxW = Math.max(maxW, w);
    }
    const H = lineH * (lines.length - 1) + size * 1.32;
    svg.setAttribute('width', Math.ceil(maxW + 6)); svg.setAttribute('height', Math.ceil(H));
    rows.forEach((r, i) => {
      const off = align === 'center' ? (maxW - r.w) / 2 : align === 'right' ? maxW - r.w : 0;
      r.cs.forEach((c, k) => {
        if (c.ch === ' ') return;
        const t = document.createElementNS(NS, 'text');
        t.setAttribute('x', (off + r.xs[k] + 3).toFixed(2)); t.setAttribute('y', (size * 1.0 + i * lineH).toFixed(2));
        t.setAttribute('font-size', size); t.setAttribute('font-family', FONT); t.setAttribute('font-weight', weight);
        t.style.fill = c.col; t.style.stroke = c.col; t.style.strokeWidth = sw; t.style.paintOrder = 'stroke';
        t.textContent = c.ch; t.__col = c.col; svg.appendChild(t); hd.chars.push(t);
      });
    });
    hd.w = maxW + 6; hd.h = H;
    if (o.w != null) writeChars(hd.chars, o.w, o.wd || clamp(0.45 + hd.chars.length * 0.055, 0.7, 2.2), size);
    if (o.fade != null) inn(svg, o.fade, { y: o.fy == null ? 18 : o.fy, dur: 0.8 });
    for (const f of hd.pending) f(hd);
  });
  return hd;
}
// on-screen box (page coords) of the chars of one colour inside a text handle
function rangeBox(hd, col) {
  const bs = hd.chars.filter(c => c.__col === col).map(c => c.getBBox());
  const x0 = hd.x - (hd.align === 'center' ? hd.w / 2 : hd.align === 'right' ? hd.w : 0);
  const X1 = Math.min(...bs.map(b => b.x)), Y1 = Math.min(...bs.map(b => b.y));
  const X2 = Math.max(...bs.map(b => b.x + b.width)), Y2 = Math.max(...bs.map(b => b.y + b.height));
  return { x: x0 + X1, y: hd.y + Y1, w: X2 - X1, h: Y2 - Y1 };
}
function recolor(hd, t, col, back) {
  hd.after(() => {
    tl.to(hd.chars, { fill: col, stroke: col, duration: 0.35, ease: 'power1.out' }, t);
    if (back != null) hd.chars.forEach(c => tl.to(c, { fill: c.__col, stroke: c.__col, duration: 0.35 }, back));
  });
}

// ---------------------------------------------------------------- shapes
function layer(parent) { const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'layer'); s.setAttribute('viewBox', '0 0 1920 1080'); parent.appendChild(s); return s; }
function S(p, tag, a) { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; }
const G = p => S(p, 'g', {});
const line = (p, x1, y1, x2, y2, col = C.white, w = 3, dash) => S(p, 'line', Object.assign({ x1, y1, x2, y2, stroke: col, 'stroke-width': w, 'stroke-linecap': 'round' }, dash ? { 'stroke-dasharray': dash } : {}));
const path = (p, d, col = C.white, w = 3, fill = 'none') => S(p, 'path', { d, stroke: col, 'stroke-width': w, fill, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
const circ = (p, cx, cy, r, fill, stroke = 'none', w = 3) => S(p, 'circle', { cx, cy, r, fill, stroke, 'stroke-width': w });
const rect = (p, x, y, w, hh, col = C.white, sw = 3, fill = 'none', rx = 0) => S(p, 'rect', { x, y, width: w, height: hh, stroke: col, 'stroke-width': sw, fill, rx });
function arrow(p, x1, y1, x2, y2, col = C.white, w = 3.5, hl = 20) {
  const g = G(p); const a = Math.atan2(y2 - y1, x2 - x1);
  const ex = x2 - Math.cos(a) * hl * 0.8, ey = y2 - Math.sin(a) * hl * 0.8;
  const shaft = line(g, x1, y1, ex, ey, col, w);
  const p1 = [x2, y2], p2 = [x2 - Math.cos(a - 0.42) * hl, y2 - Math.sin(a - 0.42) * hl], p3 = [x2 - Math.cos(a + 0.42) * hl, y2 - Math.sin(a + 0.42) * hl];
  const head = S(g, 'polygon', { points: [p1, p2, p3].map(q => q.join(',')).join(' '), fill: col });
  return { g, shaft, head };
}
function grow(a, t, dur = 0.7) { draw(a.shaft, t, { dur }); tl.set(a.head, { opacity: 0 }, 0); tl.to(a.head, { opacity: 1, duration: 0.15 }, t + dur * 0.85); }
function brace(p, x1, x2, y, col = C.white, depth = 26, up = false) {
  const s = up ? -1 : 1, m = (x1 + x2) / 2, d2 = depth / 2, r = Math.min(24, (x2 - x1) / 6);
  return path(p, `M${x1},${y} Q${x1},${y + s * d2} ${x1 + r},${y + s * d2} L${m - r},${y + s * d2} Q${m},${y + s * d2} ${m},${y + s * depth} Q${m},${y + s * d2} ${m + r},${y + s * d2} L${x2 - r},${y + s * d2} Q${x2},${y + s * d2} ${x2},${y}`, col, 3);
}
function pop(els, t, o = {}) { inn(els, t, Object.assign({ y: 0, s: 0, dur: 0.6, ease: 'back.out(2)', stagger: 0.06, origin: '50% 50%' }, o)); }
function indicate(el, t, s = 1.18) { to(el, t, { scale: s, transformOrigin: '50% 50%', duration: 0.3, ease: 'power2.out' }); to(el, t + 0.3, { scale: 1, duration: 0.4, ease: 'power2.inOut' }); }
function ico(parent, name, x, y, size, col, sw = 1.1) {
  const d = add(parent, `<div class="abs" style="left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px;color:${col}">${icon(name)}</div>`);
  const s = d.firstElementChild; s.setAttribute('width', size); s.setAttribute('height', size); s.setAttribute('stroke-width', sw);
  return d;
}
const strokes = d => [...d.querySelectorAll('path,circle,rect,line,polyline,polygon,ellipse')].filter(e => e.getAttribute('stroke') !== 'none');
function drawIco(d, t, dur = 1.1) { draw(strokes(d), t, { dur, stagger: 0.05 }); }
function frame(parent, src, x, y, w, hh) { return add(parent, `<div class="frame" style="left:${x}px;top:${y}px;width:${w}px;height:${hh}px"><img src="../common/assets/${src}"></div>`); }
function cap(parent, x, y, w, html, align = 'left') { return add(parent, `<div class="cap" style="left:${x}px;top:${y}px;width:${w}px;text-align:${align}">${html}</div>`); }
function fadeAll(els, t, d = 0.5) { out(els, t, { y: 0, dur: d }); }
// a sub-group that exists only from beat a to the end of beat b
function grp(sc, a, b) { const g = add(sc, '<div class="abs" style="inset:0"></div>'); tl.set(g, { autoAlpha: 0 }, 0); tl.set(g, { autoAlpha: 1 }, at(a, -0.05)); tl.to(g, { autoAlpha: 0, duration: 0.35 }, endOf(b, -0.35)); return g; }

// ---------------------------------------------------------------- section headers + corner label
const SECTIONS = [];
const corner = add(document.getElementById('stage'), '<div class="corner"></div>');
function header(sc, beatId, num, zh, en) {
  const t0 = at(beatId);
  const n = T(sc, 960, 330, String(num), { size: 120, col: C.blue, align: 'center', w: t0 + 0.05, wd: 0.6, weight: 500 });
  const tt = T(sc, 960, 500, L(zh, en), { size: L(84, 80), align: 'center', w: t0 + 0.35, wd: 1.2 });
  const s = layer(sc);
  const ul = line(s, 660, 640, 1260, 640, C.white, 2.5);
  draw(ul, t0 + 0.6, { dur: 0.9 });
  fadeAll([n.el, tt.el, s], endOf(beatId, -0.45), 0.4);
  sfx('ui/click-soft', t0 + 0.08, 0.55);
  SECTIONS.push({ a: endOf(beatId, -0.1), label: `<b>${num}</b>${L(zh, en)}` });
}
DECOR.push(t => {
  let lab = '', a = -1;
  SECTIONS.forEach((s, i) => { const nxt = SECTIONS[i + 1]; const until = nxt ? nxt.a - BD['s' + (i + 2)] : TOTAL; if (t >= s.a && t < until) { lab = s.label; a = s.a; } });
  if (corner.__l !== lab) { corner.innerHTML = lab; corner.__l = lab; }
  corner.style.opacity = lab ? clamp((t - a) / 0.6).toFixed(3) : 0;
});
const sub = (sc, beat, zh, en, o = {}) => T(sc, 960, o.y || 118, L(zh, en), Object.assign({ size: 40, col: C.grey, align: 'center', fade: at(beat, 0.05) }, o));

// =====================================================================================
// INTRO: title, life, questions
// =====================================================================================
{
  const sc = scene('title', 'questions');
  const k = T(sc, 960, 330, L('第一章　人工智能概述　·　第一节', 'Chapter 1 · Introduction to AI  ·  Lesson 1'), { size: 34, col: C.grey, align: 'center', fade: at('title', 0.2) });
  const tt = T(sc, 960, 420, L('什么是人工智能？', 'What Is Artificial Intelligence?'), { size: L(110, 96), align: 'center', w: at('title', 0.5), wd: 1.8 });
  const s0 = layer(sc);
  const ul = line(s0, 560, 600, 1360, 600, C.blue, 3); draw(ul, at('title', 1.6), { dur: 1.0 });
  sfx('magic/sparkle', at('title', 0.5), 0.5);
  fadeAll([k.el, tt.el, s0], endOf('title', -0.45), 0.4);

  // life: three examples drawn as line icons, joined by a brace into "AI"
  const items = [['face-id', '刷脸进站', 'Face-scan gates'], ['device-speaker', '智能音箱', 'Smart speakers'], ['robot', '送餐机器人', 'Delivery robots']];
  const X = [500, 960, 1420], gs = [];
  items.forEach(([ic, z, e], i) => {
    const d = ico(sc, ic, X[i], 330, 180, C.white, 1); drawIco(d, at('life', 0.1 + i * 0.35), 1.1);
    const lb = T(sc, X[i], 460, L(z, e), { size: 44, align: 'center', w: at('life', 0.5 + i * 0.35) });
    gs.push(d, lb.el);
  });
  const s1 = layer(sc);
  const br = brace(s1, 380, 1540, 560, C.yellow, 40); draw(br, at('life', 2.0), { dur: 0.9 });
  const ai = T(sc, 960, 620, L('人工智能', 'Artificial Intelligence'), { size: 56, col: C.yellow, align: 'center', w: at('life', 2.6) });
  sfx('ui/click-soft', at('life', 0.15), 0.45);
  fadeAll([...gs, s1, ai.el], endOf('life', -0.45), 0.4);

  // questions: "AI = ?"
  const q = T(sc, 960, 380, L('人工智能 {white:=} {yellow:?}', 'AI {white:=} {yellow:?}'), { size: 140, align: 'center', col: C.white, w: at('questions', 0.1), wd: 1.3 });
  q.after(h => { const qm = h.chars[h.chars.length - 1]; indicate(qm, at('questions', 1.9), 1.35); });
  sfx('ui/focus', at('questions', 1.9), 0.6);
}

// =====================================================================================
// 1 THE DREAM: one number line carries legends (above) and documented machines (below)
// =====================================================================================
{
  const sc = scene('s1', 'band');
  header(sc, 's1', 1, '智能机器的梦想', 'The Dream of Intelligent Machines');
  const Y = 610, X0 = 150, X1 = 1770, Y0 = -1100, Y1 = 1300;
  const xr = yr => X0 + (yr - Y0) * (X1 - X0) / (Y1 - Y0);
  const tlg = add(sc, '<div class="abs" style="inset:0"></div>');
  const s = layer(tlg);
  const ax = line(s, X0 - 20, Y, X1 + 10, Y, C.white, 2.5);
  const ah = S(s, 'polygon', { points: `${X1 + 30},${Y} ${X1 + 8},${Y - 9} ${X1 + 8},${Y + 9}`, fill: C.white });
  const t0 = at('yanshi', -0.2);
  draw(ax, t0, { dur: 1.0 }); inn(ah, t0 + 0.9, { y: 0, dur: 0.3 });
  const ticks = [[-1000, '公元前1000年', '1000 BC'], [-500, '公元前500年', '500 BC'], [1, '公元1年', 'AD 1'], [500, '公元500年', 'AD 500'], [1000, '公元1000年', 'AD 1000']];
  ticks.forEach(([yr, z, e], i) => {
    const tk = line(s, xr(yr), Y - 10, xr(yr), Y + 10, C.white, 2.5); draw(tk, t0 + 0.2 + i * 0.08, { dur: 0.3 });
    T(tlg, xr(yr), Y + 18, L(z, e), { size: 22, col: C.grey, align: 'center', fade: t0 + 0.4 + i * 0.08, fy: 6 });
  });
  // key
  const key = layer(tlg);
  line(key, 1440, 98, 1500, 98, C.white, 3, '8 7'); line(key, 1440, 138, 1500, 138, C.white, 8);
  const k1 = T(tlg, 1515, 80, L('传说', 'Legend'), { size: 26, col: C.grey });
  const k2 = T(tlg, 1515, 120, L('有文献记载', 'Documented'), { size: 26, col: C.grey });
  inn([key, k1.el], t0 + 0.6, { y: 0, dur: 0.6 });
  tl.set([...key.children].slice(1), { opacity: 0 }, 0); to([...key.children].slice(1), at('hero', 0.2), { opacity: 1, duration: 0.5 });
  tl.set(k2.el, { opacity: 0 }, 0); to(k2.el, at('hero', 0.2), { opacity: 1, duration: 0.5 });

  // legends: era spans above the line (dashed = legend)
  const legends = [
    ['yanshi', -1046, -771, C.blue, '偃师', 'Yan Shi', '西周', 'Western Zhou', '能歌善舞的人偶', 'a singing, dancing figure', 300, 175],
    ['luban', -770, -476, C.teal, '鲁班', 'Lu Ban', '春秋', 'Spring & Autumn', '飞三天的竹鸟', 'a bamboo bird, flew 3 days', 610, 345],
    ['zhuge', 220, 280, C.green, '诸葛亮', 'Zhuge Liang', '三国', 'Three Kingdoms', '运粮的“木牛流马”', 'the grain-carrying “wooden ox”', 1010, 175],
    ['yin', 618, 907, C.gold, '殷文亮', 'Yin Wenliang', '唐代', 'Tang dynasty', '会“劝酒”的机器人', 'a robot that urged guests to drink', 1370, 345],
  ];
  const legEls = [];
  legends.forEach(([id, a, b, col, nz, ne, ez, ee, dz, de, lx, ly]) => {
    const tb = at(id, 0.05);
    const bar = rect(s, xr(a), Y - 30, xr(b) - xr(a), 22, col, 3, 'none'); bar.setAttribute('stroke-dasharray', '9 6');
    draw(bar, tb, { dur: 0.8, len: 2 * (xr(b) - xr(a) + 22) + 4 });
    const lead = line(s, (xr(a) + xr(b)) / 2, Y - 34, lx, ly + 150, col, 2, '4 6'); draw(lead, tb + 0.4, { dur: 0.6 });
    const n = T(tlg, lx, ly, L(nz, ne), { size: 50, col, align: 'center', w: tb + 0.5 });
    const e = T(tlg, lx, ly + 66, L(ez, ee), { size: 24, col: C.grey, align: 'center', fade: tb + 0.8 });
    const d = T(tlg, lx, ly + 100, L(dz, de), { size: 28, align: 'center', fade: tb + 1.0 });
    legEls.push(n.el, e.el, d.el, lead);
    sfx('ui/click-soft', tb + 0.1, 0.4);
  });
  const lg = T(tlg, 960, 720, L('以上均为传说，并无事实考证', 'These are legends, not historical fact'), { size: 34, col: C.yellow, align: 'center', w: at('yin', 3.6) });
  out(lg.el, endOf('yin', -0.3), { y: 0, dur: 0.4 });
  // whole timeline steps aside for the Greek myth and the "longing" beat, then returns dimmed for real machines
  to(tlg, endOf('yin', -0.3), { opacity: 0, duration: 0.5, ease: 'power1.in' });
  to(tlg, at('hero', -0.2), { opacity: 1, duration: 0.6, ease: 'power1.out' });
  tl.set(legEls, { opacity: 1 }, 0);
  to(legEls, at('hero', -0.2), { opacity: 0, duration: 0.01 });

  // Hephaestus
  const im = frame(sc, 'hephaestus.jpg', 170, 190, 730, 430);
  const c1 = cap(sc, 170, 640, 730, L('图1.1.1　古罗马浮雕：工匠之神赫菲斯托斯正在打造盾牌', 'Fig. 1.1.1  Ancient Roman relief: Hephaestus, god of craftsmen, forging a shield'));
  inn(im, at('hephaestus', 0.05), { y: 0, s: 0.96, dur: 0.9 }); inn(c1, at('hephaestus', 0.5), { y: 10 });
  const hk = T(sc, 1000, 220, L('古希腊神话', 'Greek mythology'), { size: 30, col: C.grey, fade: at('hephaestus', 0.2) });
  const hn = T(sc, 1000, 270, L('赫菲斯托斯', 'Hephaestus'), { size: 72, col: C.yellow, w: at('hephaestus', 0.4) });
  const hr = T(sc, 1000, 380, L('火与工匠之神', 'God of fire and craftsmen'), { size: 36, col: C.grey, fade: at('hephaestus', 1.2) });
  const hs = T(sc, 1000, 470, L('拥有用{gold:黄金}制成的\n自动仆人', 'Had automatic servants\nmade of {gold:gold}'), { size: 46, w: at('hephaestus', 1.8), lh: 1.45 });
  sfx('ui/focus', at('hephaestus', 0.4), 0.45);
  fadeAll([im, c1, hk.el, hn.el, hr.el, hs.el], endOf('hephaestus', -0.4), 0.4);

  // longing: legend -> longing -> drive to explore
  const LX = [400, 960, 1520], words = [['传说', 'Legends', '并无事实考证', 'Not historical fact'], ['向往', 'Longing', '对智能机器的向往', 'for intelligent machines'], ['探索', 'Exploration', '推动科学家不断探索', 'drives scientists forward']];
  const lgs = layer(sc), lEls = [lgs];
  words.forEach(([z, e, dz, de], i) => {
    const w = T(sc, LX[i], 340, L(z, e), { size: L(76, 62), col: [C.grey, C.yellow, C.blue][i], align: 'center', w: at('longing', 0.1 + i * 1.3) });
    const d = T(sc, LX[i], 470, L(dz, de), { size: 30, col: C.grey, align: 'center', fade: at('longing', 0.6 + i * 1.3) });
    lEls.push(w.el, d.el);
    const gaps = [[LX[0] + 175, LX[1] - 135], [LX[1] + 135, LX[2] - 190]];
    if (i < 2) grow(arrow(lgs, gaps[i][0], 386, gaps[i][1], 386, C.white, 3), at('longing', 0.9 + i * 1.3), 0.5);
  });
  fadeAll(lEls, endOf('longing', -0.4), 0.4);

  // documented machines below the line
  const real = [
    ['hero', 1, 100, '希罗', 'Hero of Alexandria', '公元1世纪 · 数学家兼工程师', '1st century AD · mathematician, engineer', '《自动装置的制作》', 'On Automaton-Making', 800, 690],
    ['jazari', 1136, 1206, '加扎利', 'Al-Jazari', '1136–1206 · 阿拉伯博学者', '1136–1206 · Arab polymath', '《精巧机械装置的知识之书》', 'The Book of Knowledge of Ingenious Mechanical Devices', 1380, 690],
  ];
  real.forEach(([id, a, b, nz, ne, ez, ee, bz, be, lx, ly]) => {
    const tb = at(id, 0.1);
    const bar = rect(s, xr(a), Y + 8, Math.max(10, xr(b) - xr(a)), 22, C.white, 0, C.white);
    tl.set(bar, { opacity: 0, scaleX: 0, transformOrigin: '0% 50%' }, 0); to(bar, tb, { opacity: 1, scaleX: 1, duration: 0.6 });
    const lead = line(s, (xr(a) + xr(b)) / 2, Y + 34, lx, ly, C.white, 2, '4 6'); draw(lead, tb + 0.3, { dur: 0.5 });
    const n = T(tlg, lx, ly + 6, L(nz, ne), { size: 48, align: 'center', w: tb + 0.4 });
    const e = T(tlg, lx, ly + 70, L(ez, ee), { size: 24, col: C.grey, align: 'center', fade: tb + 0.8 });
    const bk = T(tlg, lx, ly + 106, L(bz, be), { size: L(28, 24), col: C.blue, align: 'center', fade: tb + 1.1 });
    sfx('ui/click-soft', tb, 0.4);
  });
  // Hero: levers + pulleys -> fully automatic, written above the line
  const hx = T(tlg, 610, 330, L('杠杆 {grey:+} 滑轮 {grey:→} {yellow:全自动木偶剧院}', 'levers {grey:+} pulleys {grey:→} {yellow:a fully automatic puppet theater}'), { size: 36, align: 'center', w: at('hero', 2.2), wd: 1.6 });
  out(hx.el, at('jazari', 0), { y: 0, dur: 0.4 });
  // al-Jazari: "50" counts up
  const fifty = add(tlg, `<div class="abs" style="left:1240px;top:240px;width:420px;text-align:center"><div style="font-family:'STIX Two Text';font-size:120px;color:${C.yellow};line-height:1">0</div><div style="font-size:30px;color:${C.white};margin-top:6px">${L('种机械设备，步骤详尽', 'machines, built step by step')}</div><div style="font-size:26px;color:${C.grey};margin-top:8px">${L('被一些人称为“现代工程之父”', 'called by some the “father of modern engineering”')}</div></div>`);
  inn(fifty, at('jazari', 1.6), { y: 16 });
  onFrame(t => { fifty.firstElementChild.textContent = Math.round(50 * ease.out(prog(t, at('jazari', 1.7), 1.6))); });
  sfx('progress/loading-tick', at('jazari', 1.7), 0.35);
  to(tlg, endOf('jazari', -0.35), { opacity: 0, duration: 0.4, ease: 'power1.in' });

  // band: figure + working schematic of the water-driven mechanism
  const bim = frame(sc, 'robot-band.jpg', 120, 200, 640, 440);
  const bc = cap(sc, 120, 660, 640, L('图1.1.2　加扎利的机器人乐团：左侧四位是由水力驱动的音乐机器人', 'Fig. 1.1.2  Al-Jazari’s robot band. The four figures on the left are water-powered musicians.'));
  inn(bim, at('band', 0), { y: 0, s: 0.96 }); inn(bc, at('band', 0.4), { y: 10 });
  const sv = layer(sc), tb = at('band', 0.6);
  // tank 1 (tips), tank 2 (with a hole), jet, paddle wheel, rod to a drummer's arm
  const tank1 = G(sv); rect(tank1, 900, 230, 170, 100, C.blue, 3); const w1 = rect(tank1, 903, 268, 164, 59, 'none', 0, C.blue); w1.setAttribute('opacity', .55);
  const tank2 = G(sv); path(tank2, 'M1110,380 L1110,480 L1290,480 L1290,380', C.blue, 3); const w2 = rect(tank2, 1113, 470, 174, 8, 'none', 0, C.blue); w2.setAttribute('opacity', .55);
  const wheel = G(sv); circ(wheel, 1260, 640, 95, 'none', C.white, 3);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; line(wheel, 1260, 640, 1260 + Math.cos(a) * 95, 640 + Math.sin(a) * 95, C.white, 2); S(wheel, 'rect', { x: 1260 + Math.cos(a) * 95 - 9, y: 640 + Math.sin(a) * 95 - 9, width: 18, height: 18, fill: C.white, transform: `rotate(${i * 45} ${1260 + Math.cos(a) * 95} ${640 + Math.sin(a) * 95})` }); }
  circ(wheel, 1260, 640, 8, C.white);
  const fig = G(sv); circ(fig, 1640, 420, 34, 'none', C.white, 3); line(fig, 1640, 454, 1640, 600, C.white, 3);
  line(fig, 1640, 600, 1610, 690, C.white, 3); line(fig, 1640, 600, 1670, 690, C.white, 3);
  S(fig, 'ellipse', { cx: 1560, cy: 590, rx: 52, ry: 18, fill: 'none', stroke: C.yellow, 'stroke-width': 3 });
  line(fig, 1508, 590, 1508, 650, C.yellow, 3); line(fig, 1612, 590, 1612, 650, C.yellow, 3);
  const arm = line(sv, 1640, 490, 1560, 545, C.white, 4);
  const rod = line(sv, 1355, 640, 1640, 500, C.grey, 2, '6 6');
  const drops = G(sv); const D = [];
  for (let i = 0; i < 6; i++) D.push(circ(drops, 0, 0, 5, C.blue));
  const jet = G(sv); const J = []; for (let i = 0; i < 6; i++) J.push(circ(jet, 0, 0, 4, C.blue));
  inn([tank1, tank2, wheel, fig, arm, rod], tb - 0.4, { y: 10, dur: 0.6, stagger: 0.07 });
  const l1 = T(sc, 985, 84, L('① 水箱装满后翻转', '① Tank fills, then tips'), { size: 30, col: C.blue, align: 'center', w: tb + 0.1 });
  const l2 = T(sc, 1260, 752, L('② 水流冲击叶片', '② Water jet turns the wheel'), { size: 30, col: C.white, align: 'center', w: tb + 1.7 });
  const l3 = T(sc, 1600, 720, L('③ 玩偶击鼓演奏', '③ The figure drums'), { size: 30, col: C.yellow, align: 'center', w: tb + 3.3 });
  to(tank1, tb + 0.6, { rotation: 38, svgOrigin: '1070 330', duration: 0.7, ease: 'power2.in' });
  onFrame(t => {
    const p = t - (tb + 1.1);
    D.forEach((d, i) => { const q = ((p - i * 0.08) % 0.5 + 0.5) % 0.5 / 0.5; const on = p > i * 0.08 && p < 2.6; d.setAttribute('cx', 1080 + q * 40); d.setAttribute('cy', 345 + q * q * 120); d.setAttribute('opacity', on ? 1 : 0); });
    const lvl = clamp(prog(t, tb + 1.2, 1.2)) * 60; w2.setAttribute('y', 478 - lvl - 8); w2.setAttribute('height', lvl + 8);
    J.forEach((d, i) => { const q = ((p - 0.6 - i * 0.07) % 0.42 + 0.42) % 0.42 / 0.42; const on = p > 0.6 + i * 0.07; d.setAttribute('cx', 1250 - q * 30); d.setAttribute('cy', 482 + q * 60); d.setAttribute('opacity', on ? 1 : 0); });
    const spin = Math.max(0, p - 0.8); gsap.set(wheel, { rotation: spin < 1 ? spin * spin * 60 : 60 + (spin - 1) * 120, svgOrigin: '1260 640' });
    const hit = p > 2.2 ? Math.abs(Math.sin((p - 2.2) * 6)) : 0;
    arm.setAttribute('x2', 1560); arm.setAttribute('y2', (545 + 30 * hit).toFixed(1));
  });
  sfx('transition/whoosh', tb + 0.6, 0.35); sfx('ui/tap-finger', tb + 2.9, 0.5); sfx('ui/tap-finger', tb + 3.4, 0.4);
}

// =====================================================================================
// 2 FROM AUTOMATION TO AI: a graph of "intelligence" against degree of automation
// =====================================================================================
{
  const sc = scene('s2', 'origin');
  header(sc, 's2', 2, '从自动化到人工智能', 'From Automation to AI');
  const s = layer(sc), O = [300, 760], W = 1300, H = 560;
  const xa = arrow(s, O[0], O[1], O[0] + W, O[1], C.white, 2.5, 18), ya = arrow(s, O[0], O[1], O[0], O[1] - H, C.white, 2.5, 18);
  grow(xa, at('mech', 0), 0.9); grow(ya, at('mech', 0.1), 0.9);
  const xl = T(sc, O[0] + W, O[1] + 18, L('自动化程度', 'Degree of automation'), { size: 30, col: C.grey, align: 'right', fade: at('mech', 0.6) });
  const yl = T(sc, O[0] - 20, O[1] - H - 56, L('“智能”程度', '“Intelligence”'), { size: 30, col: C.grey, fade: at('mech', 0.6) });
  const f = x => O[1] - 40 - 150 * (1 - Math.exp(-x / 420));       // rises, then levels off
  let d = ''; for (let x = 0; x <= W - 60; x += 10) d += (x ? 'L' : 'M') + (O[0] + x) + ',' + f(x).toFixed(1);
  const curve = path(s, d, C.blue, 4); draw(curve, at('mech', 1.0), { dur: 2.2 });
  const pts = [[160, '古代自动机械', 'Early automata'], [520, '蒸汽机', 'Steam engine'], [820, '内燃机', 'Combustion engine'], [1120, '电力', 'Electricity']];
  pts.forEach(([x, z, e], i) => {
    const t = at('mech', 1.3 + i * 0.55);
    const dot = circ(s, O[0] + x, f(x), 9, C.blue); pop(dot, t);
    T(sc, O[0] + x, f(x) + 26, L(z, e), { size: 26, col: C.white, align: 'center', fade: t + 0.1, fy: 8 });
  });
  sfx('ui/click-soft', at('mech', 1.3), 0.4);
  // limited: human level far above
  const hy = O[1] - H + 60;
  const hl = line(s, O[0], hy, O[0] + W - 60, hy, C.yellow, 3, '14 10'); draw(hl, at('limited', 0.4), { dur: 1.0 });
  T(sc, O[0] + W - 60, hy - 58, L('人类智能：丰富而高超', 'Human intelligence: rich and powerful'), { size: 32, col: C.yellow, align: 'right', fade: at('limited', 0.8) });
  const lim = T(sc, O[0] + W - 170, f(W) - 72, L('单一、有限', 'narrow, limited'), { size: 32, col: C.blue, align: 'right', fade: at('limited', 1.4) });
  const gap = arrow(s, O[0] + W - 140, f(W - 140) - 14, O[0] + W - 140, hy + 14, C.white, 2.5, 16);
  const gap2 = arrow(s, O[0] + W - 140, hy + 14, O[0] + W - 140, f(W - 140) - 14, C.white, 2.5, 16);
  grow(gap, at('limited', 2.0), 0.5); grow(gap2, at('limited', 2.0), 0.5);
  sfx('ui/focus', at('limited', 2.0), 0.4);
  // origin: how do we close the gap?
  const up = arrow(s, O[0] + 640, f(640) - 18, O[0] + 640, hy + 18, C.yellow, 4, 22); grow(up, at('origin', 0.2), 1.0);
  const qq = T(sc, O[0] + 680, (f(640) + hy) / 2 - 50, L('如何让机器拥有\n类似人的智能？', 'How can machines gain\nhuman-like intelligence?'), { size: 38, col: C.white, w: at('origin', 0.8), lh: 1.4 });
  const src = T(sc, 960, 150, L('{yellow:人工智能思想的源头}', '{yellow:Where the idea of AI began}'), { size: 46, align: 'center', w: at('origin', 2.4) });
  sfx('magic/sparkle', at('origin', 2.4), 0.45);
}

// =====================================================================================
// 2b "Intelligence": a node graph of abilities, then animals vs humans
// =====================================================================================
{
  const sc = scene('intel', 'animals');
  const def = T(sc, 960, 110, L('“智能”：生物所具备的{yellow:一般性精神能力}', '“Intelligence”: the {yellow:general mental ability} of living things'), { size: 46, align: 'center', w: at('intel', 0.1), wd: 1.8 });
  const s = layer(sc), cx = 960, cy = 540, R = 270;
  const ab = L(['推理', '理解', '计划', '解决问题', '抽象思维', '表达意念', '语言', '学习'], ['Reasoning', 'Understanding', 'Planning', 'Problem-solving', 'Abstract thought', 'Expressing ideas', 'Language', 'Learning']);
  const core = circ(s, cx, cy, 74, 'none', C.yellow, 3); draw(core, at('intel', 1.0), { dur: 0.8 });
  const cl = T(sc, cx, cy - 32, L('智能', 'Intelligence'), { size: L(46, 30), col: C.yellow, align: 'center', w: at('intel', 1.2) });
  const nodeEls = [];
  ab.forEach((a, i) => {
    const ang = -Math.PI / 2 + i * Math.PI * 2 / 8, nx = cx + Math.cos(ang) * R * 1.35, ny = cy + Math.sin(ang) * R;
    const ln = line(s, cx + Math.cos(ang) * 80, cy + Math.sin(ang) * 80 * (R / (R * 1.35)) * 1.35, nx - Math.cos(ang) * 30, ny - Math.sin(ang) * 30, C.blue, 2.5);
    const t = at('intel', 1.6 + i * 0.28);
    draw(ln, t, { dur: 0.4 });
    const dt = circ(s, nx, ny, 8, C.blue); pop(dt, t + 0.3);
    const lb = T(sc, nx, ny + (Math.sin(ang) > 0.3 ? 16 : Math.sin(ang) < -0.3 ? -58 : -20), a, { size: 32, align: Math.cos(ang) > 0.3 ? 'left' : Math.cos(ang) < -0.3 ? 'right' : 'center', fade: t + 0.3, fy: 6 });
    if (Math.abs(Math.cos(ang)) > 0.3) gsap.set(lb.el, { x: Math.cos(ang) > 0 ? 22 : -22 });
    nodeEls.push(lb.el);
  });
  sfx('ui/click-soft', at('intel', 1.6), 0.4);
  fadeAll([s, cl.el, ...nodeEls], endOf('intel', -0.4), 0.4);
  // animals vs humans: two sets, humans larger
  const s2 = layer(sc);
  const a1 = circ(s2, 600, 600, 190, 'rgba(92,208,179,.10)', C.teal, 3), h1 = circ(s2, 1300, 590, 260, 'rgba(88,196,221,.10)', C.blue, 3);
  draw(a1, at('animals', 0.1), { dur: 0.9 }); draw(h1, at('animals', 1.6), { dur: 1.0 });
  tl.set([a1, h1], { fillOpacity: 0 }, 0); to(a1, at('animals', 0.6), { fillOpacity: 1, duration: 0.6 }); to(h1, at('animals', 2.2), { fillOpacity: 1, duration: 0.6 });
  T(sc, 600, 320, L('动物', 'Animals'), { size: 50, col: C.teal, align: 'center', w: at('animals', 0.4) });
  T(sc, 600, 515, L('控制肢体、追踪猎物\n逃离风险\n甚至学习、组织、规划', 'Control movement,\ntrack prey, escape danger,\neven learn and plan'), { size: 30, align: 'center', fade: at('animals', 0.9), lh: 1.5 });
  T(sc, 1300, 240, L('人类', 'Humans'), { size: 56, col: C.blue, align: 'center', w: at('animals', 1.9) });
  T(sc, 1300, 510, L('更加高级和全面\n尤其擅长{yellow:抽象思维}', 'More advanced and complete,\nespecially in {yellow:abstract thought}'), { size: 36, align: 'center', w: at('animals', 2.5), lh: 1.55 });
  sfx('ui/focus', at('animals', 2.5), 0.4);
}

// =====================================================================================
// 2c McCarthy, his definition, thinking as computation
// =====================================================================================
{
  const sc = scene('mccarthy', 'compute');
  sub(sc, 'mccarthy', '“人工智能”的提出', 'Naming “Artificial Intelligence”');
  const im = frame(sc, 'mccarthy.jpg', 200, 230, 480, 360);
  const c1 = cap(sc, 200, 610, 480, L('图1.1.3　约翰·麦卡锡（1927–2011）', 'Fig. 1.1.3  John McCarthy (1927–2011)'));
  inn(im, at('mccarthy', 0.05), { y: 0, s: 0.96 }); inn(c1, at('mccarthy', 0.4), { y: 10 });
  const n = T(sc, 780, 250, L('约翰·麦卡锡', 'John McCarthy'), { size: 70, w: at('mccarthy', 0.3) });
  const r1 = T(sc, 780, 360, L('美国计算机学家', 'American computer scientist'), { size: 34, col: C.grey, fade: at('mccarthy', 1.0) });
  const r2 = T(sc, 780, 430, L('“人工智能”一词的提出者', 'Coined the term “artificial intelligence”'), { size: 40, col: C.yellow, w: at('mccarthy', 1.4) });
  sfx('ui/focus', at('mccarthy', 0.3), 0.45);
  fadeAll([n.el, r1.el, r2.el], endOf('mccarthy', -0.3), 0.35);
  const qt = T(sc, 780, 250, L('“人工智能是制造{yellow:智能机器}的\n科学与工程，尤其是指\n{yellow:智能的计算机程序}。”', '“The science and engineering\nof making {yellow:intelligent machines},\nespecially {yellow:intelligent computer}\n{yellow:programs}.”'), { size: 48, w: at('quote', 0.1), wd: 3.0, lh: 1.5 });
  const qa = T(sc, 780, 560, L('—— 约翰·麦卡锡', '— John McCarthy'), { size: 32, col: C.grey, fade: at('quote', 3.0) });
  sfx('keyboard/type', at('quote', 0.2), 0.25);
  fadeAll([im, c1, qt.el, qa.el], endOf('quote', -0.4), 0.4);
  // compute: thinking ≈ computation
  const eq = T(sc, 960, 230, L('人类的思维过程 {yellow:≈} 计算过程', 'Human thinking {yellow:≈} computation'), { size: 64, align: 'center', w: at('compute', 0.1), wd: 1.6 });
  const s = layer(sc);
  const bx = rect(s, 810, 470, 300, 150, C.blue, 3, 'none', 8); draw(bx, at('compute', 1.8), { dur: 0.8 });
  const bl = T(sc, 960, 512, L('计算机', 'Computer'), { size: 42, col: C.blue, align: 'center', w: at('compute', 2.1) });
  const a1 = arrow(s, 470, 545, 790, 545, C.white, 3), a2 = arrow(s, 1130, 545, 1450, 545, C.white, 3);
  grow(a1, at('compute', 2.4), 0.6); grow(a2, at('compute', 3.0), 0.6);
  T(sc, 440, 520, L('输入', 'input'), { size: 34, col: C.grey, align: 'right', fade: at('compute', 2.4) });
  T(sc, 1480, 520, L('同样的结果', 'same result'), { size: 34, col: C.yellow, fade: at('compute', 3.4) });
  T(sc, 960, 690, L('完成同样的计算，就可能{yellow:复现}同样的思维过程', 'Do the same computation, and a machine may {yellow:reproduce} the thinking'), { size: 36, align: 'center', fade: at('compute', 3.8) });
  const dots = G(s); const P = []; for (let i = 0; i < 5; i++) P.push(circ(dots, 0, 0, 6, C.yellow));
  onFrame(t => { const p = t - at('compute', 3.0); P.forEach((d, i) => { const q = ((p * 0.6 + i * 0.2) % 1); const x = q < 0.5 ? lerp(480, 790, q * 2) : lerp(1130, 1440, (q - 0.5) * 2); d.setAttribute('cx', x); d.setAttribute('cy', 545); d.setAttribute('opacity', p > 0 && (q < 0.48 || q > 0.52) ? 0.9 : 0); }); });
  sfx('magic/ai-process', at('compute', 2.4), 0.35);
}

// =====================================================================================
// DEFINITION, two keys, and the "is this AI?" check
// =====================================================================================
{
  const sc = scene('def', 'quiz2');
  const dsub = sub(sc, 'def', '人工智能的定义', 'Defining AI');
  out(dsub.el, endOf('keys', -0.4), { y: 0, dur: 0.3 });
  const dfn = T(sc, 960, L(400, 350), L('人工智能是探讨用{blue:计算机}{yellow:模拟人类智能行为}的科学', 'AI is the science of using {blue:computers}\nto {yellow:simulate human intelligent behavior}'), { size: L(60, 62), align: 'center', w: at('def', 0.2), wd: 2.6, lh: 1.5 });
  sfx('keyboard/type', at('def', 0.3), 0.25);
  const s = layer(sc);
  dfn.after(hd => {
    const b = rangeBox(hd, C.blue), y = rangeBox(hd, C.yellow);
    const rb = rect(s, b.x - 12, b.y - 10, b.w + 24, b.h + 20, C.blue, 3, 'none', 6), ry = rect(s, y.x - 12, y.y - 10, y.w + 24, y.h + 20, C.yellow, 3, 'none', 6);
    draw(rb, at('keys', 0.1), { dur: 0.8 }); draw(ry, at('keys', 1.6), { dur: 0.9 });
    const la = arrow(s, b.x + b.w / 2, b.y - 16, b.x + b.w / 2, b.y - 90, C.blue, 3);
    const lb = arrow(s, y.x + y.w / 2, y.y + y.h + 16, y.x + y.w / 2, y.y + y.h + 90, C.yellow, 3);
    grow(la, at('keys', 0.6), 0.5); grow(lb, at('keys', 2.1), 0.5);
    const tA = T(sc, b.x + b.w / 2, b.y - 150, L('实现手段：计算', 'The means: computation'), { size: 36, col: C.blue, align: 'center', w: at('keys', 0.9) });
    const tB = T(sc, y.x + y.w / 2, y.y + y.h + 100, L('“需要动脑子”：感知 · 记忆 · 推理 · 动作', 'Takes brainpower: perceiving · remembering · reasoning · acting'), { size: 32, col: C.yellow, align: 'center', w: at('keys', 2.4), wd: 1.6 });
    // definition moves up for the check
    fadeAll([s, tA.el, tB.el], endOf('keys', -0.4), 0.4);
  });
  sfx('ui/focus', at('keys', 0.1), 0.4); sfx('ui/focus', at('keys', 1.6), 0.4);
  to(dfn.el, endOf('keys', -0.2), { y: L(-245, -195), scale: 0.62, duration: 0.8, ease: 'power2.inOut' });
  // check table
  const qg = add(sc, '<div class="abs" style="inset:0"></div>'); gsap.set(qg, { y: L(0, 40) });
  const tq = T(qg, 960, 300, L('想一想：这算人工智能吗？', 'Quick check: is this AI?'), { size: 44, col: C.white, align: 'center', w: at('quiz1', 0.2) });
  const s2 = layer(qg);
  const rows = [['quiz1', '希罗的木偶剧院', 'Hero’s puppet theater', '机械实现，没有{red:计算}', 'Mechanical: no {red:computation}', 470],
                ['quiz2', '汽车行驶、吊车移动吊臂', 'A car driving, a crane lifting', '简单功能，不算{red:智能行为}', 'Simple functions: not {red:intelligent behavior}', 610]];
  const hl = line(s2, 260, 425, 1660, 425, C.dim, 2); draw(hl, at('quiz1', 0.6), { dur: 0.7 });
  rows.forEach(([id, ez, ee, rz, re, yy], i) => {
    const t = at(id, 0.6);
    T(qg, 290, yy, L(ez, ee), { size: 40, w: t });
    T(qg, L(1050, 960), yy + L(4, 8), L(rz, re), { size: L(34, 30), col: C.grey, w: t + 1.0 });
    const xg = G(s2); line(xg, 1560, yy + 8, 1610, yy + 58, C.red, 6); line(xg, 1610, yy + 8, 1560, yy + 58, C.red, 6);
    draw([...xg.children], t + 2.0, { dur: 0.3, stagger: 0.15 });
    sfx('feedback/error-tone', t + 2.1, 0.35);
    if (i === 0) { const sep = line(s2, 260, yy + 115, 1660, yy + 115, C.dim, 2); draw(sep, t + 0.2, { dur: 0.6 }); }
  });
  T(qg, 1585, 360, L('人工智能？', 'AI?'), { size: 28, col: C.grey, align: 'center', fade: at('quiz1', 0.8) });
}

// =====================================================================================
// behavior vs process: a black box
// =====================================================================================
{
  const sc = scene('behavior', 'behavior2');
  sub(sc, 'behavior', '模拟“行为”，而非“过程”', 'Simulate the behavior, not the process');
  const s = layer(sc);
  const bx = rect(s, 760, 260, 400, 260, C.white, 3, '#000', 10); draw(bx, at('behavior', 0.2), { dur: 0.9 });
  const tangle = G(s); const r = rng(11); const N = [];
  for (let i = 0; i < 16; i++) N.push([790 + r() * 340, 290 + r() * 200]);
  for (let i = 0; i < 26; i++) { const a = N[Math.floor(r() * 16)], b = N[Math.floor(r() * 16)]; line(tangle, a[0], a[1], b[0], b[1], C.dim, 1.5); }
  N.forEach(p => circ(tangle, p[0], p[1], 4, C.grey));
  inn(tangle, at('behavior', 0.9), { y: 0, dur: 0.8 });
  const qm = T(sc, 960, 320, '?', { size: 120, col: C.white, align: 'center', w: at('behavior', 2.6) });
  const ai = arrow(s, 420, 390, 740, 390, C.white, 3), ao = arrow(s, 1180, 390, 1500, 390, C.yellow, 3.5);
  grow(ai, at('behavior', 0.6), 0.6); grow(ao, at('behavior', 1.2), 0.6);
  T(sc, 400, 365, L('输入', 'Input'), { size: 34, col: C.grey, align: 'right', fade: at('behavior', 0.6) });
  T(sc, 1520, 350, L('智能行为', 'Intelligent behavior'), { size: 38, col: C.yellow, w: at('behavior', 1.4) });
  T(sc, 1520, 405, L('外在表现', 'what we can observe'), { size: 28, col: C.grey, fade: at('behavior', 1.8) });
  T(sc, 960, 196, L('智能过程：极为复杂，至今未完全了解', 'The intelligent process: very complex, not fully understood'), { size: 32, col: C.grey, align: 'center', w: at('behavior', 2.8) });
  sfx('ui/focus', at('behavior', 2.6), 0.45);
  // mainstream: a computer reproduces the input -> behavior mapping
  const cb = rect(s, 760, 660, 400, 120, C.blue, 3, 'none', 10); draw(cb, at('behavior2', 0.2), { dur: 0.8 });
  T(sc, 960, 690, L('计算机', 'Computer'), { size: 40, col: C.blue, align: 'center', w: at('behavior2', 0.4) });
  const p1 = path(s, 'M500,390 Q500,720 740,720', C.white, 3), p2 = path(s, 'M1180,720 Q1340,720 1340,412', C.yellow, 3.5);
  draw(p1, at('behavior2', 0.6), { dur: 0.7 }); draw(p2, at('behavior2', 1.1), { dur: 0.7 });
  T(sc, 1370, 600, L('主流：模拟智能行为', 'Mainstream: simulate the behavior'), { size: 34, col: C.yellow, w: at('behavior2', 1.5) });
  const ins = arrow(s, 960, 530, 960, 650, C.blue, 3); ins.shaft.setAttribute('stroke-dasharray', '6 6');
  tl.set(ins.g, { opacity: 0 }, 0); to(ins.g, at('behavior2', 3.0), { opacity: 1, duration: 0.5 });
  T(sc, 935, 568, L('理解智能过程 → 关键启发', 'Understanding the process\n→ key inspiration'), { size: 26, col: C.blue, align: 'right', fade: at('behavior2', 3.2), fy: 6 });
  sfx('ui/click-soft', at('behavior2', 1.5), 0.4);
}

// =====================================================================================
// 3 EASILY CONFUSED CONCEPTS
// =====================================================================================
{
  const sc = scene('s3', 'c4');
  header(sc, 's3', 3, '区分易混淆的概念', 'Concepts Often Confused with AI');
  // c1: the threshold for "intelligent" moves over time
  const g1 = grp(sc, 'c1', 'c1');
  const s = layer(g1);
  sub(g1, 'c1', '“智能”没有绝对标准', 'No fixed standard for “intelligent”', { col: C.white, size: 46, fade: null, w: at('c1', 0.05) });
  const AX = 600;
  const ax = arrow(s, 260, AX, 1660, AX, C.white, 2.5, 16); grow(ax, at('c1', 0.3), 0.8);
  T(g1, 1660, AX + 22, L('新奇程度', 'How new it feels'), { size: 26, col: C.grey, align: 'right', fade: at('c1', 0.6) });
  const items = [['cooker', '电饭锅', 'Rice cooker'], ['calculator', '计算器', 'Calculator'], ['wind', '电吹风', 'Hair dryer'], ['propeller', '电风扇', 'Electric fan']];
  const IX = [860, 1030, 1200, 1370], icons = [];
  items.forEach(([ic, z, e], i) => { const d = ico(g1, ic, IX[i], AX - 80, 80, C.white, 1.3); drawIco(d, at('c1', 0.8 + i * 0.15), 0.8); T(g1, IX[i], AX + 26, L(z, e), { size: 24, align: 'center', fade: at('c1', 1.0 + i * 0.15), fy: 6 }); icons.push(d); });
  const thr = G(s); line(thr, 0, AX - 230, 0, AX + 90, C.yellow, 3, '10 8');
  const tl1 = T(g1, 760, AX - 300, L('刚发明时：好神奇！', 'When new: amazing!'), { size: 34, col: C.yellow, align: 'center', fade: at('c1', 1.2) });
  tl.set(thr, { x: 760, opacity: 0 }, 0); to(thr, at('c1', 1.2), { opacity: 1, duration: 0.4 });
  to(thr, at('c1', 2.6), { x: 1450, duration: 1.6, ease: 'power2.inOut' });
  out(tl1.el, at('c1', 2.5), { y: 0, dur: 0.3 });
  const tl2 = T(g1, 1440, AX - 300, L('如今：习以为常', 'Today: ordinary'), { size: 34, col: C.grey, align: 'center', fade: at('c1', 3.9) });
  to(icons, at('c1', 3.0), { opacity: 0.4, duration: 0.8 });
  sfx('transition/swipe-horizontal', at('c1', 2.6), 0.4);
  fadeAll(g1, endOf('c1', -0.35), 0.35);
  // c1b: how much AI is inside?
  const g2 = grp(sc, 'c1b', 'c1b'), s2 = layer(g2);
  T(g2, 960, 200, L('智能机器', 'An intelligent machine'), { size: 46, align: 'center', w: at('c1b', 0.1) });
  const parts = [[360, 480, C.grey, '机械设计', 'Mechanical design'], [840, 420, C.blue, '电路控制', 'Circuits'], [1260, 300, C.yellow, '人工智能（计算）', 'AI (computation)']];
  parts.forEach(([x, w, col, z, e], i) => {
    const r = rect(s2, x, 330, w, 110, col, 3, col === C.yellow ? 'rgba(247,217,111,.18)' : col === C.blue ? 'rgba(88,196,221,.14)' : 'rgba(138,138,138,.14)');
    tl.set(r, { scaleX: 0, transformOrigin: '0% 50%' }, 0); to(r, at('c1b', 0.5 + i * 0.4), { scaleX: 1, duration: 0.6 });
    T(g2, x + w / 2, 362, L(z, e), { size: 32, col, align: 'center', fade: at('c1b', 0.8 + i * 0.4), fy: 0 });
  });
  const br = brace(s2, 1270, 1550, 460, C.yellow, 34); draw(br, at('c1b', 2.4), { dur: 0.6 });
  T(g2, 1410, 520, L('它有多少人工智能成分？', 'How much AI is inside?'), { size: 38, col: C.yellow, align: 'center', w: at('c1b', 2.8) });
  T(g2, 360, 560, L('人工智能是实现智能机器的\n{white:一种}方式', 'AI is {white:one} way\nto build smart machines'), { size: 34, col: C.grey, fade: at('c1b', 1.6), lh: 1.5 });
  sfx('ui/focus', at('c1b', 2.8), 0.4);
  fadeAll(g2, endOf('c1b', -0.35), 0.35);
  // c2: automation vs AI
  const g3 = grp(sc, 'c2', 'c2'), s3 = layer(g3);
  const vl = line(s3, 960, 200, 960, 800, C.dim, 2); draw(vl, at('c2', 0.1), { dur: 0.6 });
  T(g3, 520, 210, L('自动化', 'Automation'), { size: 56, col: C.teal, align: 'center', w: at('c2', 0.2) });
  T(g3, 520, 320, L('机械的外在动作\n可靠机械设计实现', 'Physical motion:\ncan be purely mechanical'), { size: 34, align: 'center', fade: at('c2', 0.8), lh: 1.6 });
  T(g3, 1400, 210, L('人工智能', 'AI'), { size: 56, col: C.yellow, align: 'center', w: at('c2', 1.4) });
  T(g3, 1400, 320, L('模拟智能行为\n应用远不止机器人', 'Simulates intelligent behavior,\nfar beyond robots'), { size: 34, align: 'center', fade: at('c2', 1.9), lh: 1.6 });
  const arm = ico(g3, 'robot', 960, 600, 130, C.white, 1.1); drawIco(arm, at('c2', 2.6), 0.9);
  T(g3, 960, 690, L('智能机器人', 'Smart robots'), { size: 28, col: C.grey, align: 'center', fade: at('c2', 2.8) });
  const ga = arrow(s3, 1040, 600, 1220, 600, C.yellow, 3); grow(ga, at('c2', 3.2), 0.5);
  T(g3, 1250, 560, L('规划抓取\n学习抓取', 'plan the grasp\nlearn the grasp'), { size: 32, col: C.yellow, w: at('c2', 3.6), lh: 1.4 });
  const gb = arrow(s3, 880, 600, 700, 600, C.teal, 3); grow(gb, at('c2', 3.2), 0.5);
  T(g3, 670, 580, L('机械动作', 'move the arm'), { size: 32, col: C.teal, align: 'right', w: at('c2', 3.6) });
  fadeAll(g3, endOf('c2', -0.35), 0.35);
  // c3: machine intelligence ≈ AI
  const g4 = grp(sc, 'c3', 'c3');
  T(g4, 960, 250, L('{blue:机器智能} {white:≈} {yellow:人工智能}', '{blue:Machine intelligence} {white:≈} {yellow:AI}'), { size: 66, align: 'center', w: at('c3', 0.1), wd: 1.6 });
  T(g4, 1380, 430, L('更强调\n模拟人类智能', 'stresses simulating\nhuman intelligence'), { size: 36, col: C.yellow, align: 'center', fade: at('c3', 2.0), lh: 1.5 });
  T(g4, 540, 430, L('表现得有智能即可\n不一定模仿人类', 'just has to act intelligently,\nhuman-like or not'), { size: 36, col: C.blue, align: 'center', fade: at('c3', 3.0), lh: 1.5 });
  const s4 = layer(g4); const b1 = brace(s4, 1200, 1560, 380, C.yellow, 30), b2 = brace(s4, 270, 810, 380, C.blue, 30);
  draw(b1, at('c3', 1.7), { dur: 0.5 }); draw(b2, at('c3', 2.7), { dur: 0.5 });
  fadeAll(g4, endOf('c3', -0.35), 0.35);
  // c4: internet, big data, AI co-evolve
  const g5 = grp(sc, 'c4', 'c4'), s5 = layer(g5);
  const P = { ai: [960, 260], net: [560, 600], data: [1360, 600] };
  const cols = { ai: C.yellow, net: C.blue, data: C.green };
  [['net', 'ai'], ['data', 'ai'], ['net', 'data']].forEach(([a, b], i) => { const l1 = line(s5, ...P[a], ...P[b], C.dim, 2.5); draw(l1, at('c4', 1.2 + i * 0.2), { dur: 0.6 }); });
  Object.entries(P).forEach(([k, [x, y]], i) => { const c = circ(s5, x, y, 70, '#0c0c0e', cols[k], 3); draw(c, at('c4', 0.1 + i * 0.3), { dur: 0.6 }); });
  T(g5, 960, 232, L('人工智能', 'AI'), { size: L(32, 38), col: C.yellow, align: 'center', w: at('c4', 0.3) });
  T(g5, 560, 572, L('互联网', 'Internet'), { size: L(34, 30), col: C.blue, align: 'center', w: at('c4', 0.5) });
  T(g5, 1360, 572, L('大数据', 'Big data'), { size: L(34, 30), col: C.green, align: 'center', w: at('c4', 0.8) });
  T(g5, 560, 690, L('信息流通', 'sharing information'), { size: 28, col: C.grey, align: 'center', fade: at('c4', 1.0) });
  T(g5, 1360, 690, L('数据的生产、存储与应用', 'producing, storing, using data'), { size: 28, col: C.grey, align: 'center', fade: at('c4', 1.2) });
  T(g5, 960, 780, L('本身不是人工智能，却是人工智能生态的重要组成部分', 'Not AI themselves, but key parts of the AI ecosystem'), { size: 32, align: 'center', fade: at('c4', 2.2) });
  const era = T(g5, 960, 120, L('协同进步 · 迈入“{yellow:智能时代}”', 'Together: into the “{yellow:intelligent era}”'), { size: 44, align: 'center', w: at('c4', 4.0) });
  const fl = G(s5); const F = []; for (let i = 0; i < 9; i++) F.push(circ(fl, 0, 0, 5, C.white));
  const edges = [['net', 'ai'], ['ai', 'data'], ['data', 'net']];
  onFrame(t => { const p = t - at('c4', 1.8); F.forEach((d, i) => { const e = edges[i % 3], q = ((p * 0.45 + Math.floor(i / 3) / 3) % 1); const A = P[e[0]], B = P[e[1]]; d.setAttribute('cx', lerp(A[0], B[0], q)); d.setAttribute('cy', lerp(A[1], B[1], q)); d.setAttribute('opacity', p > 0 && q > 0.15 && q < 0.85 ? 0.9 : 0); }); });
  sfx('magic/sparkle', at('c4', 4.0), 0.4);
}

// =====================================================================================
// 4 FEATURES OF MODERN AI
// =====================================================================================
{
  const sc = scene('s4', 'model');
  header(sc, 's4', 4, '现代人工智能的特征', 'Features of Modern AI');
  // elements: a complete graph on four nodes
  const g1 = grp(sc, 'elements', 'elements'), s = layer(g1);
  const E = [['知识', 'Knowledge', C.yellow, 640, 300], ['数据', 'Data', C.green, 1280, 300], ['算法', 'Algorithms', C.blue, 640, 680], ['算力', 'Computing power', C.red, 1280, 680]];
  E.forEach(([z, e, col, x, y], i) => {
    const c = circ(s, x, y, 26, col); pop(c, at('elements', 0.2 + i * 0.25));
    T(g1, x + (x < 960 ? -50 : 50), y - 30, L(z, e), { size: 44, col, align: x < 960 ? 'right' : 'left', w: at('elements', 0.3 + i * 0.25) });
  });
  let k = 0; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { const l1 = line(s, E[i][3], E[i][4], E[j][3], E[j][4], C.white, 2); s.insertBefore(l1, s.firstChild); draw(l1, at('elements', 1.4 + k++ * 0.15), { dur: 0.5 }); }
  T(g1, 960, 820, L('相互作用', 'interacting'), { size: 36, col: C.grey, align: 'center', fade: at('elements', 2.4) });
  sfx('ui/click-soft', at('elements', 0.2), 0.4);
  fadeAll(g1, endOf('elements', -0.35), 0.35);
  // eras: data and computing grow; methods shift from knowledge to learning
  const g2 = grp(sc, 'eras', 'eras'), s2 = layer(g2), O = [280, 760], W = 1360, H = 520;
  grow(arrow(s2, O[0], O[1], O[0] + W, O[1], C.white, 2.5, 16), at('eras', 0), 0.7); grow(arrow(s2, O[0], O[1], O[0], O[1] - H, C.white, 2.5, 16), at('eras', 0.1), 0.7);
  T(g2, O[0] + W, O[1] + 16, L('时间', 'time'), { size: 28, col: C.grey, align: 'right', fade: at('eras', 0.5) });
  const fx = (x, k) => O[1] - 20 - (H - 80) * (Math.exp(x / W * k) - 1) / (Math.exp(k) - 1);
  [[4.2, C.green, '数据', 'Data'], [5.2, C.red, '算力', 'Computing']].forEach(([kk, col, z, e], i) => {
    let d = ''; for (let x = 0; x <= W - 80; x += 10) d += (x ? 'L' : 'M') + (O[0] + x) + ',' + fx(x, kk).toFixed(1);
    draw(path(s2, d, col, 4), at('eras', 0.6 + i * 0.2), { dur: 2.0 });
    T(g2, O[0] + W - 70, fx(W - 80, kk) - (i ? 10 : 60), L(z, e), { size: 32, col, fade: at('eras', 2.4) });
  });
  const split = line(s2, O[0] + 700, O[1], O[0] + 700, O[1] - H + 20, C.dim, 2, '8 8'); draw(split, at('eras', 1.6), { dur: 0.6 });
  T(g2, O[0] + 350, O[1] - H + 30, L('早期\n{yellow:基于知识的方法}', 'Early days\n{yellow:knowledge-based methods}'), { size: 32, col: C.grey, align: 'center', w: at('eras', 1.0), lh: 1.5 });
  T(g2, O[0] + 1030, O[1] - H + 30, L('后来\n{blue:让机器自主学习}', 'Later\n{blue:machines learn on their own}'), { size: 32, col: C.grey, align: 'center', w: at('eras', 2.8), lh: 1.5 });
  fadeAll(g2, endOf('eras', -0.35), 0.35);
  // learn: knowledge feeding saturates below the limit of human knowledge; learning can pass it
  const g3 = grp(sc, 'learn', 'learn'), s3 = layer(g3);
  T(g3, 960, 110, L('特征一：{yellow:自主学习}', 'Feature 1: {yellow:autonomous learning}'), { size: 48, align: 'center', w: at('learn', 0.05) });
  grow(arrow(s3, O[0], O[1], O[0] + W, O[1], C.white, 2.5, 16), at('learn', 0.3), 0.7); grow(arrow(s3, O[0], O[1], O[0], O[1] - H, C.white, 2.5, 16), at('learn', 0.4), 0.7);
  T(g3, O[0] + W, O[1] + 16, L('学习的数据与时间', 'more data and training'), { size: 28, col: C.grey, align: 'right', fade: at('learn', 0.8) });
  T(g3, O[0] + 20, O[1] - H - 10, L('能力', 'ability'), { size: 28, col: C.grey, fade: at('learn', 0.8) });
  const lim = O[1] - 330;
  draw(line(s3, O[0], lim, O[0] + W - 60, lim, C.white, 2.5, '12 10'), at('learn', 0.9), { dur: 0.8 });
  T(g3, O[0] + 20, lim - 50, L('人类知识的极限', 'limit of human knowledge'), { size: 30, fade: at('learn', 1.1) });
  let dA = '', dB = ''; for (let x = 0; x <= W - 80; x += 10) { dA += (x ? 'L' : 'M') + (O[0] + x) + ',' + (O[1] - 20 - 260 * (1 - Math.exp(-x / 260))).toFixed(1); dB += (x ? 'L' : 'M') + (O[0] + x) + ',' + (O[1] - 20 - 470 * Math.pow(x / (W - 80), 1.6)).toFixed(1); }
  draw(path(s3, dA, C.grey, 4), at('learn', 1.6), { dur: 1.6 });
  T(g3, O[0] + W - 80, O[1] - 262, L('知识灌输', 'experts feed in knowledge'), { size: 30, col: C.grey, align: 'right', fade: at('learn', 2.8) });
  draw(path(s3, dB, C.yellow, 5), at('learn', 3.4), { dur: 2.2 });
  T(g3, O[0] + W - 200, O[1] - H + 10, L('机器学习：自主学习', 'machine learning'), { size: 32, col: C.yellow, align: 'right', fade: at('learn', 5.0) });
  sfx('magic/sparkle', at('learn', 4.8), 0.45);
  fadeAll(g3, endOf('learn', -0.35), 0.35);
  // data: 1.75 million copies
  const g4 = grp(sc, 'data', 'data'), s4 = layer(g4);
  T(g4, 960, 110, L('特征二：{yellow:大数据驱动}', 'Feature 2: {yellow:big data}'), { size: 48, align: 'center', w: at('data', 0.05) });
  T(g4, 960, 230, L('ChatGPT（2022年底）训练所用的文本，相当于', 'ChatGPT (late 2022): its training text equals about'), { size: 34, col: C.grey, align: 'center', fade: at('data', 0.6) });
  const num = add(g4, `<div class="abs" style="left:0;right:0;top:300px;text-align:center;font-family:'STIX Two Text';font-size:150px;color:${C.yellow};line-height:1">0</div>`);
  inn(num, at('data', 1.0), { y: 0, dur: 0.4 });
  onFrame(t => { const v = Math.round(1750000 * ease.inout(prog(t, at('data', 1.1), 2.6))); num.textContent = v.toLocaleString('en-US'); });
  T(g4, 960, 470, L('本《红楼梦》', 'copies of Dream of the Red Chamber'), { size: 44, align: 'center', w: at('data', 2.6) });
  const grid = G(s4); const B = [];
  for (let i = 0; i < 60; i++) B.push(rect(grid, 420 + (i % 30) * 36, 610 + Math.floor(i / 30) * 60, 26, 46, C.blue, 2, 'rgba(88,196,221,.15)', 2));
  B.forEach((b, i) => { tl.set(b, { opacity: 0 }, 0); tl.to(b, { opacity: 1, duration: 0.15 }, at('data', 1.2 + i * 0.035)); });
  T(g4, 960, 770, L('数据来源：本教材', 'Figure as given in the textbook'), { size: 24, col: C.grey, align: 'center', fade: at('data', 3.6) });
  sfx('progress/loading-tick', at('data', 1.2), 0.35); sfx('feedback/achievement', at('data', 3.7), 0.35);
  fadeAll(g4, endOf('data', -0.35), 0.35);
  // model vs program: a neural network
  const g5 = grp(sc, 'model', 'model'), s5 = layer(g5);
  T(g5, 960, 110, L('特征三：{yellow:模型与程序分离}', 'Feature 3: {yellow:model and program are separate}'), { size: 48, align: 'center', w: at('model', 0.05) });
  const pb = rect(s5, 180, 330, 420, 300, C.grey, 3, 'none', 10); draw(pb, at('model', 0.6), { dur: 0.8 });
  T(g5, 390, 360, L('程序', 'Program'), { size: 46, col: C.white, align: 'center', w: at('model', 0.8) });
  T(g5, 390, 460, L('不必为每一步\n编写指令', 'no need to code\nevery step'), { size: 32, col: C.grey, align: 'center', fade: at('model', 1.2), lh: 1.5 });
  const Ls = [4, 6, 6, 3], NX = [880, 1120, 1360, 1600], nodes = [];
  Ls.forEach((n, li) => { nodes.push([]); for (let i = 0; i < n; i++) nodes[li].push([NX[li], 470 + (i - (n - 1) / 2) * 66]); });
  const eg = G(s5), ng = G(s5), edgesEl = [];
  for (let li = 0; li < 3; li++) nodes[li].forEach(a => nodes[li + 1].forEach(b => edgesEl.push([li, line(eg, a[0], a[1], b[0], b[1], C.blue, 1.2)])));
  const circles = []; nodes.forEach((ly, li) => ly.forEach(p => circles.push([li, circ(ng, p[0], p[1], 20, '#0c0c0e', C.white, 2.5)])));
  tl.set(eg, { opacity: 0 }, 0); to(eg, at('model', 2.4), { opacity: 0.45, duration: 1.0 });
  circles.forEach(([li, c], i) => pop(c, at('model', 1.8 + li * 0.18 + i * 0.01)));
  const fillc = circles.map(([li, c]) => c); const rr = rng(5); const ph = fillc.map(() => rr());
  onFrame(t => { const p = t - at('model', 3.4); fillc.forEach((c, i) => { const li = circles[i][0]; const a = p > li * 0.35 ? 0.15 + 0.75 * Math.abs(Math.sin((p - li * 0.35) * 1.6 + ph[i] * 6)) : 0; c.setAttribute('fill', `rgba(88,196,221,${(p > 0 ? a : 0).toFixed(3)})`); }); });
  T(g5, 1240, 730, L('模型（神经网络）：存储知识，自主决策', 'Model (neural network): stores knowledge, makes decisions'), { size: 32, col: C.blue, align: 'center', w: at('model', 3.0) });
  const vs = T(g5, 735, 440, '≠', { size: 80, col: C.white, align: 'center', w: at('model', 2.2) });
  sfx('magic/ai-process', at('model', 3.4), 0.35);
}

// =====================================================================================
// 5 APPLICATIONS AND IMPACT
// =====================================================================================
{
  const sc = scene('s5', 'risks');
  header(sc, 's5', 5, '人工智能的应用与影响', 'Applications and Impact');
  const g1 = grp(sc, 'apps1', 'apps1');
  sub(g1, 'apps1', '传统人工智能领域', 'Everyday AI', { col: C.white, size: 44, fade: null, w: at('apps1', 0.05) });
  const A = [['face-id', '刷脸支付', 'Face payment'], ['microphone', '语音助手', 'Voice assistants'], ['thumb-up', '推荐系统', 'Recommendations'], ['steering-wheel', '自动驾驶', 'Self-driving'], ['robot', '送餐机器人', 'Delivery robots']];
  A.forEach(([ic, z, e], i) => { const x = 260 + i * 350; const d = ico(g1, ic, x, 430, 140, [C.blue, C.teal, C.green, C.yellow, C.gold][i], 1.1); drawIco(d, at('apps1', 0.3 + i * 0.3), 0.9); T(g1, x, 540, L(z, e), { size: 34, align: 'center', w: at('apps1', 0.5 + i * 0.3) }); });
  sfx('ui/click-soft', at('apps1', 0.3), 0.4);
  fadeAll(g1, endOf('apps1', -0.35), 0.35);
  const g2 = grp(sc, 'apps2', 'apps2'), s2 = layer(g2);
  sub(g2, 'apps2', '学科交叉融合', 'AI across disciplines', { col: C.white, size: 44, fade: null, w: at('apps2', 0.05) });
  const hub = circ(s2, 960, 480, 70, 'none', C.yellow, 3); draw(hub, at('apps2', 0.2), { dur: 0.6 });
  T(g2, 960, 452, 'AI', { size: 46, col: C.yellow, align: 'center', w: at('apps2', 0.4) });
  const D = [['stethoscope', '医疗健康', 'Medicine'], ['telescope', '天文学', 'Astronomy'], ['chart-line', '金融分析', 'Finance'], ['traffic-lights', '城市交通', 'City traffic'], ['school', '教育教学', 'Education']];
  D.forEach(([ic, z, e], i) => {
    const ang = Math.PI + i * Math.PI / 4, x = 960 + Math.cos(ang) * 520, y = 520 + Math.sin(ang) * 300;
    const ln = line(s2, 960 + Math.cos(ang) * 80, 480 + Math.sin(ang) * 80, x - Math.cos(ang) * 70, y - Math.sin(ang) * 60, C.dim, 2.5); draw(ln, at('apps2', 0.6 + i * 0.25), { dur: 0.4 });
    const d = ico(g2, ic, x, y - 10, 90, C.white, 1.3); drawIco(d, at('apps2', 0.8 + i * 0.25), 0.7);
    T(g2, x, y + 44, L(z, e), { size: 30, align: 'center', fade: at('apps2', 0.9 + i * 0.25), fy: 6 });
  });
  fadeAll(g2, endOf('apps2', -0.35), 0.35);
  // AlphaFold: a chain of amino acids folds
  const g3 = grp(sc, 'alphafold', 'alphafold'), s3 = layer(g3);
  T(g3, 480, 150, 'AlphaFold', { size: 56, col: C.white, align: 'center', w: at('alphafold', 0.05) });
  T(g3, 480, 240, L('氨基酸序列 → 蛋白质三维结构', 'Amino acid sequence → 3D protein structure'), { size: L(32, 28), col: C.grey, align: 'center', fade: at('alphafold', 0.5) });
  const N = 26, beads = [], cols = [C.blue, C.teal, C.green, C.yellow, C.red, C.purple];
  const chainP = G(s3); const chain = path(chainP, '', C.dim, 3);
  for (let i = 0; i < N; i++) beads.push(circ(s3, 0, 0, 11, cols[(i * 7) % 6]));
  const fold = i => { const a = i / N * Math.PI * 4.2; const r = 60 + 120 * Math.sin(i / N * Math.PI); return [480 + Math.cos(a) * r * 1.1, 470 + Math.sin(a) * r * 0.8 + Math.sin(i * 1.3) * 18]; };
  onFrame(t => {
    const p = ease.inout(prog(t, at('alphafold', 1.3), 2.6)); let d = '';
    beads.forEach((b, i) => { const sx = 140 + i * (680 / (N - 1)), sy = 470; const [fx, fy] = fold(i); const x = lerp(sx, fx, p), y = lerp(sy, fy, p); b.setAttribute('cx', x.toFixed(1)); b.setAttribute('cy', y.toFixed(1)); d += (i ? 'L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1); });
    chain.setAttribute('d', d);
  });
  inn([chainP, ...beads], at('alphafold', 0.4), { y: 0, s: 0, dur: 0.4, stagger: 0.02, ease: 'back.out(2)' });
  const im = frame(g3, 'alphafold.jpg', 930, 170, 860, 463);
  inn(im, at('alphafold', 1.6), { y: 0, s: 0.97 });
  cap(g3, 930, 648, 860, L('图1.1.4　氨基酸串折叠成蛋白质的三维结构　© Johan Jarnestad / 瑞典皇家科学院', 'Fig. 1.1.4  A string of amino acids folds into a 3D protein.  © Johan Jarnestad / The Royal Swedish Academy of Sciences'));
  T(g3, 480, 680, L('2024年诺贝尔化学奖', '2024 Nobel Prize in Chemistry'), { size: 40, col: C.yellow, align: 'center', w: at('alphafold', 3.8) });
  T(g3, 480, 745, L('授予戴密斯·哈萨比斯与约翰·江珀，\n表彰其蛋白质结构预测', 'shared by Demis Hassabis and John Jumper\nfor protein structure prediction'), { size: 26, col: C.grey, align: 'center', fade: at('alphafold', 4.4), lh: 1.45 });
  sfx('transition/dissolve', at('alphafold', 1.3), 0.35); sfx('feedback/achievement', at('alphafold', 3.9), 0.35);
  fadeAll(g3, endOf('alphafold', -0.35), 0.35);
  const g4 = grp(sc, 'risks', 'risks');
  sub(g4, 'risks', '也要重视潜在风险', 'Mind the risks', { col: C.red, size: 48, fade: null, w: at('risks', 0.05) });
  [['lock-open', '隐私泄露', 'Privacy leaks'], ['mask', '信息伪造', 'Fake information'], ['briefcase', '冲击传统岗位', 'Impact on jobs']].forEach(([ic, z, e], i) => {
    const x = 520 + i * 440; const d = ico(g4, ic, x, 430, 150, C.red, 1.1); drawIco(d, at('risks', 0.5 + i * 0.4), 0.8);
    T(g4, x, 550, L(z, e), { size: 40, align: 'center', w: at('risks', 0.7 + i * 0.4) });
  });
  sfx('feedback/error-tone', at('risks', 0.5), 0.3);
}

// =====================================================================================
// 6 HOW TO LEARN AI
// =====================================================================================
{
  const sc = scene('s6', 'tips');
  header(sc, 's6', 6, '如何学习人工智能', 'How to Learn AI');
  const tips = [['打好基础', 'Build foundations', '数学功底与相关学科', 'math and related subjects'], ['关注核心概念', 'Grasp core ideas', '机器学习、人工神经网络', 'machine learning, neural networks'], ['动手实践', 'Practice hands-on', '小项目、小实验', 'small projects and experiments'], ['关注前沿', 'Follow new advances', '养成主动了解的习惯', 'make it a habit'], ['讨论与交流', 'Discuss and share', '小组协作，激发思路', 'team up, spark ideas']];
  tips.forEach(([z, e, dz, de], i) => {
    const y = 200 + i * 118, t = at('tips', 0.1 + i * 0.75);
    T(sc, 470, y, `${i + 1}.`, { size: 50, col: C.blue, align: 'right', w: t, wd: 0.4 });
    T(sc, 500, y, L(z, e), { size: 50, w: t + 0.15, wd: 0.8 });
    T(sc, 1050, y + 14, L(dz, de), { size: 32, col: C.grey, fade: t + 0.6, fy: 0 });
  });
  sfx('ui/click-soft', at('tips', 0.1), 0.35);
}

// =====================================================================================
// 7 SUMMARY
// =====================================================================================
{
  const sc = scene('s7', 'end');
  header(sc, 's7', 7, '总结', 'Summary');
  const d = T(sc, 960, 380, L('人工智能是一门运用{blue:计算机}\n{yellow:模拟人类智能行为}的科学', 'AI is the science of using {blue:computers}\nto {yellow:simulate human intelligent behavior}'), { size: 64, align: 'center', w: at('sum', 0.1), wd: 2.4, lh: 1.5 });
  fadeAll(d.el, endOf('sum', -0.35), 0.35);
  const U = [['独特的研究目标', 'A unique goal', '实现类似人的\n智能机器', 'build human-like\nintelligent machines', C.yellow], ['独特的实现工具', 'A unique tool', '计算机', 'the computer', C.blue], ['独特的方法论', 'A unique method', '融合知识与数据，\n通过学习获取技能', 'combine knowledge and data;\nlearn skills from them', C.green]];
  const s = layer(sc), ue = [s];
  U.forEach(([z, e, dz, de, col], i) => {
    const x = 400 + i * 560, t = at('unique', 0.3 + i * 0.9);
    const n = T(sc, x, 360, L(z, e), { size: 46, col, align: 'center', w: t });
    const dd = T(sc, x, 480, L(dz, de), { size: 34, align: 'center', fade: t + 0.6, lh: 1.5 });
    ue.push(n.el, dd.el);
    if (i) { const v = line(s, x - 280, 350, x - 280, 620, C.dim, 2); draw(v, t - 0.2, { dur: 0.5 }); }
  });
  fadeAll(ue, endOf('unique', -0.35), 0.35);
  T(sc, 960, 350, L('现代社会的“{yellow:基础工具}”', 'A {yellow:basic tool} of modern society'), { size: 80, align: 'center', w: at('end', 0.1), wd: 1.8 });
  const s2 = layer(sc); draw(line(s2, 560, 500, 1360, 500, C.blue, 3), at('end', 1.6), { dur: 0.9 });
  T(sc, 960, 600, L('下一节　人类智能的起源', 'Next lesson: The Origins of Human Intelligence'), { size: 34, col: C.grey, align: 'center', fade: at('end', 2.6) });
  sfx('impact/logo-reveal', at('end', 0.1), 0.45);
}
