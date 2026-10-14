// Audition A: "flat vector" science-explainer look (Kurzgesagt-like): deep space background, bright flat
// shapes with a single shade, friendly round characters, bouncy pops and constant gentle motion.

const K = { navy: '#232867', navy2: '#2e3480', deep: '#1b1f55', dark: '#0f1130', white: '#ffffff', muted: '#aab0e6',
  yellow: '#ffc93c', orange: '#ff8a3d', coral: '#ff5d73', pink: '#f25f9a', teal: '#2ed6b5', cyan: '#45c6ff', purple: '#8b6cff',
  green: '#7ed957', gold: '#f7b733', wood: '#c98b4f', woodD: '#9a6232', red: '#ff4d5e', lav: '#e6e8ff' };
const SH = 'rgba(8,9,30,.22)';

// ---------------------------------------------------------------- building blocks
function art(parent, cx, cy, w, h, inner, vb) {
  return add(parent, `<div class="art" style="left:${cx - w / 2}px;top:${cy - h / 2}px;width:${w}px;height:${h}px"><svg viewBox="${vb || `0 0 ${w} ${h}`}">${inner}</svg></div>`);
}
const q = (el, sel) => el.querySelector(sel);
const qa = (el, sel) => [...el.querySelectorAll(sel)];
function tx(parent, x, y, html, o = {}) {
  const { size = 40, w = 1600, align = 'center', cls = '', lh = 1.28, col } = o;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return add(parent, `<div class="tx ${cls}" style="left:${left}px;top:${y}px;width:${w}px;text-align:${align};font-size:${size}px;line-height:${lh};${col ? `color:${col};` : ''}">${html}</div>`);
}
function pop(els, t, o = {}) { inn(els, t, Object.assign({ y: 0, s: 0.2, dur: 0.75, ease: 'back.out(1.9)', stagger: 0.1, origin: '50% 50%' }, o)); }
function rise(els, t, o = {}) { inn(els, t, Object.assign({ y: 40, dur: 0.8, ease: 'back.out(1.5)', stagger: 0.08 }, o)); }
function bob(el, amp = 10, sp = 1.4, ph = 0) { onFrame(t => { el.style.translate = `0px ${(Math.sin(t * sp + ph) * amp).toFixed(2)}px`; }); }
function rot(el, cx, cy, fn) { onFrame(t => el.setAttribute('transform', `rotate(${fn(t).toFixed(2)} ${cx} ${cy})`)); }
function sway(el, cx, cy, amp, sp, ph = 0) { rot(el, cx, cy, t => Math.sin(t * sp + ph) * amp); }
function grp(sc, a, b) { const g = add(sc, '<div class="abs" style="inset:0"></div>'); tl.set(g, { autoAlpha: 0 }, 0); tl.set(g, { autoAlpha: 1 }, at(a, -0.05)); tl.to(g, { autoAlpha: 0, duration: 0.35 }, endOf(b, -0.35)); return g; }
const crescent = (cx, cy, r) => `<path d="M${cx},${cy - r} A${r},${r} 0 0 1 ${cx},${cy + r} A${(r * 0.6).toFixed(1)},${r} 0 0 0 ${cx},${cy - r}Z" fill="${SH}"/>`;
const planet = (cx, cy, r, col, ring) => `${ring ? `<ellipse cx="${cx}" cy="${cy}" rx="${r * 1.7}" ry="${r * 0.42}" fill="none" stroke="${ring}" stroke-width="${r * 0.09}" opacity=".8"/>` : ''}<circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}"/>${crescent(cx, cy, r)}<circle cx="${cx - r * 0.42}" cy="${cy - r * 0.38}" r="${r * 0.13}" fill="rgba(255,255,255,.35)"/>`;
function gear(cx, cy, r, n, col) {
  let d = ''; const ri = r * 0.8;
  for (let i = 0; i < n * 2; i++) { const a0 = i * Math.PI / n, a1 = (i + 1) * Math.PI / n, rr = i % 2 ? ri : r; d += (i ? 'L' : 'M') + (cx + Math.cos(a0) * rr).toFixed(1) + ',' + (cy + Math.sin(a0) * rr).toFixed(1) + 'L' + (cx + Math.cos(a1) * rr).toFixed(1) + ',' + (cy + Math.sin(a1) * rr).toFixed(1); }
  return `<path d="${d}Z" fill="${col}"/><circle cx="${cx}" cy="${cy}" r="${(r * 0.3).toFixed(1)}" fill="${K.deep}"/>`;
}
function badge(parent, cx, cy, r, col, ic) {
  const d = add(parent, `<div class="badge" style="left:${cx - r}px;top:${cy - r}px;width:${2 * r}px;height:${2 * r}px;background:${col}">${icon(ic)}</div>`);
  const s = d.firstElementChild; if (s) { s.setAttribute('width', r * 1.05); s.setAttribute('height', r * 1.05); }
  return d;
}
function photo(parent, src, x, y, w, h, r = 0) { const d = add(parent, `<div class="photo" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><img src="../common/assets/${src}"></div>`); gsap.set(d, { rotation: r }); return d; }
function cap(parent, x, y, w, html, align = 'left') { return add(parent, `<div class="cap" style="left:${x}px;top:${y}px;width:${w}px;text-align:${align}">${html}</div>`); }
function glow(parent, cx, cy, r, col, a = 0.35) { return add(parent, `<div class="abs" style="left:${cx - r}px;top:${cy - r}px;width:${2 * r}px;height:${2 * r}px;border-radius:50%;background:radial-gradient(circle, ${col} 0%, transparent 68%);opacity:${a}"></div>`); }
function pill(parent, x, y, html, bg, col = K.dark, size = 28) { const d = add(parent, `<div class="abs" style="left:${x}px;top:${y}px;transform:translateX(-50%)"><span class="pill" style="background:${bg};color:${col};font-size:${size}px">${html}</span></div>`); gsap.set(d, { xPercent: -50 }); d.style.transform = ''; return d; }

// characters / props (each drawn in a 200x200 box unless noted)
const person = (col, face = K.deep) => `<ellipse cx="100" cy="193" rx="46" ry="7" fill="${SH}"/>
  <g class="armL"><rect x="38" y="104" width="24" height="62" rx="12" fill="${col}"/></g><g class="armR"><rect x="138" y="104" width="24" height="62" rx="12" fill="${col}"/></g>
  <rect x="58" y="96" width="84" height="94" rx="38" fill="${col}"/><path d="M104 96 a38 38 0 0 1 38 38 v18 a38 38 0 0 1 -38 38z" fill="${SH}"/>
  <circle cx="100" cy="58" r="38" fill="${col}"/>${crescent(100, 58, 38)}<circle cx="87" cy="56" r="5.5" fill="${face}"/><circle cx="113" cy="56" r="5.5" fill="${face}"/>`;
const robot = (col, eye = K.cyan) => `<ellipse cx="100" cy="194" rx="50" ry="7" fill="${SH}"/>
  <line x1="100" y1="24" x2="100" y2="44" stroke="${col}" stroke-width="6"/><circle class="ant" cx="100" cy="20" r="9" fill="${K.coral}"/>
  <rect x="52" y="42" width="96" height="70" rx="24" fill="${col}"/><rect x="66" y="58" width="68" height="38" rx="16" fill="${K.deep}"/>
  <circle class="eye" cx="86" cy="77" r="8" fill="${eye}"/><circle class="eye" cx="114" cy="77" r="8" fill="${eye}"/>
  <g class="armL"><rect x="36" y="124" width="18" height="44" rx="9" fill="${col}"/></g><g class="armR"><rect x="146" y="124" width="18" height="44" rx="9" fill="${col}"/></g>
  <rect x="60" y="118" width="80" height="56" rx="18" fill="${col}"/><path d="M104 118 h18 a18 18 0 0 1 18 18 v20 a18 18 0 0 1 -18 18 h-18z" fill="${SH}"/>
  <circle cx="76" cy="182" r="12" fill="${K.deep}"/><circle cx="124" cy="182" r="12" fill="${K.deep}"/>`;
const brain = `<path d="M58 120 C26 112 28 68 60 62 C62 34 98 28 110 46 C128 26 164 36 162 64 C190 72 186 114 158 122 C160 150 118 160 106 140 C90 158 56 148 58 120Z" fill="${K.pink}"/>
  <path d="M106 50 C96 70 116 84 104 104 C96 118 112 128 106 140" stroke="#c94379" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M70 84 C82 80 88 92 80 102 M138 76 C128 84 132 98 146 100 M126 120 C118 112 130 104 140 110" stroke="#c94379" stroke-width="6" fill="none" stroke-linecap="round"/>`;
const computer = `<rect x="28" y="40" width="144" height="98" rx="14" fill="${K.cyan}"/><rect x="40" y="52" width="120" height="74" rx="7" fill="${K.deep}"/>
  <rect class="ln" x="52" y="64" width="60" height="9" rx="4" fill="${K.yellow}"/><rect class="ln" x="52" y="82" width="88" height="9" rx="4" fill="${K.teal}"/><rect class="ln" x="52" y="100" width="44" height="9" rx="4" fill="${K.pink}"/>
  <rect x="88" y="138" width="24" height="22" fill="#2f9bd1"/><rect x="58" y="158" width="84" height="13" rx="6.5" fill="${K.cyan}"/>`;

// ---------------------------------------------------------------- background stars + section chrome
const stars = document.getElementById('stars').getContext('2d');
const SP = []; { const r = rng(3); for (let i = 0; i < 140; i++) SP.push({ x: r() * 1920, y: r() * 1080, r: 0.6 + r() * 1.9, ph: r() * 6.28, sp: 0.6 + r() * 1.6, d: 2 + r() * 8 }); }
DECOR.push(t => {
  stars.clearRect(0, 0, 1920, 1080);
  for (const s of SP) { const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * s.sp + s.ph)); stars.fillStyle = `rgba(230,232,255,${a.toFixed(3)})`; stars.beginPath(); stars.arc((s.x - t * s.d + 1920 * 4) % 1920, s.y, s.r, 0, 6.283); stars.fill(); }
});
const SECS = [], COLS = [K.coral, K.yellow, K.teal, K.cyan, K.purple, K.green, K.orange];
const cornerEl = document.getElementById('corner');
function header(sc, beatId, num, zh, en) {
  const t0 = at(beatId), col = COLS[num - 1];
  const P = art(sc, 960, 400, 360, 360, `<circle class="rg" cx="180" cy="180" r="170" fill="none" stroke="${col}" stroke-width="6" opacity=".5"/>${planet(180, 180, 120, col)}<text x="180" y="222" text-anchor="middle" font-size="128" font-weight="900" fill="${K.dark}" font-family="Nunito, Noto Sans SC">${num}</text>`);
  const tt = tx(sc, 960, 620, L(zh, en), { size: L(78, 74), cls: 'h' });
  pop(P, t0 + 0.05, { s: 0, dur: 0.9 });
  const rg = q(P, '.rg'); tl.set(rg, { scale: 0.6, opacity: 0, transformOrigin: '50% 50%' }, 0); to(rg, t0 + 0.25, { scale: 1.15, opacity: 0.6, duration: 0.9, ease: 'power2.out' }); to(rg, t0 + 1.0, { opacity: 0, duration: 0.6 });
  rise(tt, t0 + 0.35);
  const dots = []; const r = rng(num * 7);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, d = add(sc, `<div class="abs" style="left:${955 + Math.cos(a) * 40}px;top:${395 + Math.sin(a) * 40}px;width:12px;height:12px;border-radius:50%;background:${COLS[i % 7]}"></div>`); dots.push(d); tl.set(d, { opacity: 0 }, 0); tl.to(d, { opacity: 1, duration: 0.05 }, t0 + 0.25); tl.to(d, { x: Math.cos(a) * (190 + r() * 80), y: Math.sin(a) * (190 + r() * 80), opacity: 0, duration: 1.1, ease: 'power2.out' }, t0 + 0.25); }
  out([P, tt], endOf(beatId, -0.4), { y: -30, dur: 0.4 });
  sfx('magic/sparkle', t0 + 0.15, 0.5);
  SECS.push({ a: endOf(beatId, -0.1), num, col, label: L(zh, en) });
}
DECOR.push(t => {
  let cur = null;
  SECS.forEach((s, i) => { const nx = SECS[i + 1]; const until = nx ? nx.a - BD['s' + (i + 2)] : TOTAL; if (t >= s.a && t < until) cur = s; });
  if (cornerEl.__c !== cur) { cornerEl.__c = cur; if (cur) { cornerEl.children[0].textContent = cur.num; cornerEl.children[0].style.background = cur.col; cornerEl.children[1].textContent = cur.label; } }
  cornerEl.style.opacity = cur ? clamp((t - cur.a) / 0.5).toFixed(3) : 0;
});

// =====================================================================================
// INTRO
// =====================================================================================
{
  const sc = scene('title', 'questions');
  const g0 = grp(sc, 'title', 'title');
  const pl = art(g0, 960, 1060, 1300, 700, planet(650, 560, 420, K.purple) + `<circle cx="470" cy="380" r="34" fill="rgba(0,0,0,.12)"/><circle cx="760" cy="300" r="22" fill="rgba(0,0,0,.12)"/><circle cx="560" cy="250" r="14" fill="rgba(0,0,0,.12)"/>`);
  const moon = art(g0, 1500, 260, 120, 120, planet(60, 60, 44, K.yellow));
  const sat = art(g0, 420, 300, 90, 90, planet(45, 45, 30, K.teal, '#fff'));
  inn(pl, at('title', 0), { y: 260, dur: 1.6, ease: 'power3.out' });
  pop([moon, sat], at('title', 0.6));
  bob(moon, 12, 1.1); bob(sat, 9, 1.5, 2);
  const k = tx(g0, 960, 250, L('第一章　人工智能概述 · 第一节', 'Chapter 1 · Introduction to AI · Lesson 1'), { size: 32, cls: 'm' });
  const t1 = tx(g0, 960, 320, L('什么是<span class="y">人工智能</span>？', 'What Is <span class="y">Artificial<br>Intelligence</span>?'), { size: L(130, 110), cls: 'h', lh: 1.1 });
  rise(k, at('title', 0.5)); pop(t1, at('title', 0.8), { s: 0.6 });
  sfx('impact/logo-reveal-v2', at('title', 0.8), 0.6);

  const g1 = grp(sc, 'life', 'life');
  const items = [
    ['刷脸进站', 'Face-scan gates', K.teal, `<rect x="120" y="40" width="44" height="140" rx="12" fill="${K.navy2}"/><rect x="128" y="56" width="28" height="34" rx="6" fill="${K.teal}"/><path d="M134 66 h4 M146 66 h4 M137 78 q5 5 10 0" stroke="${K.deep}" stroke-width="3" fill="none" stroke-linecap="round"/><g transform="translate(18,52) scale(.62)">${person(K.orange)}</g><rect class="scan" x="22" y="70" width="90" height="5" rx="2.5" fill="${K.teal}"/>`],
    ['智能音箱', 'Smart speakers', K.cyan, `<g class="wave" opacity=".8"><path d="M150 70 q22 30 0 60" stroke="${K.cyan}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M168 54 q34 46 0 92" stroke="${K.cyan}" stroke-width="8" fill="none" stroke-linecap="round"/></g><rect x="62" y="50" width="76" height="130" rx="30" fill="${K.lav}"/><path d="M100 50 h8 a30 30 0 0 1 30 30 v70 a30 30 0 0 1 -30 30 h-8z" fill="${SH}"/><ellipse cx="100" cy="56" rx="30" ry="8" fill="${K.cyan}"/><circle cx="100" cy="120" r="20" fill="${K.navy2}"/>`],
    ['送餐机器人', 'Delivery robots', K.yellow, `<g class="rb"><rect x="66" y="10" width="68" height="12" rx="6" fill="${K.lav}"/><path d="M78 10 q22 -26 44 0z" fill="${K.coral}"/><g transform="translate(20,20) scale(.8)">${robot(K.yellow)}</g></g>`],
  ];
  const X = [480, 960, 1440];
  items.forEach(([z, e, col, inner], i) => {
    const b = art(g1, X[i], 430, 330, 330, `<circle cx="165" cy="165" r="160" fill="${K.navy}"/><circle cx="165" cy="165" r="160" fill="none" stroke="${col}" stroke-width="8"/><g transform="translate(40,35) scale(1.25)">${inner}</g>`);
    const lb = tx(g1, X[i], 625, L(z, e), { size: 46, w: 420, cls: 'h' });
    pop(b, at('life', 0.1 + i * 0.25)); rise(lb, at('life', 0.35 + i * 0.25));
    sfx('ui/tap-finger', at('life', 0.15 + i * 0.25), 0.4);
    if (i === 0) { const sn = q(b, '.scan'); onFrame(t => sn.setAttribute('y', (64 + 50 * Math.abs(Math.sin((t - at('life')) * 2.2))).toFixed(1))); }
    if (i === 1) { const w = q(b, '.wave'); onFrame(t => w.setAttribute('opacity', (0.3 + 0.7 * Math.abs(Math.sin(t * 3))).toFixed(2))); }
    if (i === 2) { const rb = q(b, '.rb'); onFrame(t => rb.setAttribute('transform', `translate(0 ${(Math.sin(t * 5) * 3).toFixed(2)})`)); }
  });

  const g2 = grp(sc, 'questions', 'questions');
  const qm = art(g2, 960, 400, 320, 360, `<path d="M90 120 C90 40 230 30 230 110 C230 170 160 170 160 230" stroke="${K.yellow}" stroke-width="54" fill="none" stroke-linecap="round"/><circle cx="160" cy="320" r="32" fill="${K.yellow}"/><path d="M200 70 C220 90 222 120 210 140" stroke="rgba(255,255,255,.35)" stroke-width="12" fill="none" stroke-linecap="round"/>`);
  const qt = tx(g2, 960, 640, L('究竟什么是人工智能？', 'What exactly is AI?'), { size: 64, cls: 'h' });
  pop(qm, at('questions', 0.1), { s: 0, dur: 1.0, ease: 'elastic.out(1,0.5)' }); rise(qt, at('questions', 0.5));
  onFrame(t => { qm.style.rotate = `${(Math.sin(t * 2) * 5).toFixed(2)}deg`; });
  const orb = [K.coral, K.teal, K.cyan].map((c, i) => art(g2, 960, 400, 40, 40, `<circle cx="20" cy="20" r="${12 + i * 3}" fill="${c}"/>`));
  orb.forEach((o, i) => onFrame(t => { const a = t * (0.9 + i * 0.3) + i * 2.1; o.style.translate = `${(Math.cos(a) * (230 + i * 30)).toFixed(1)}px ${(Math.sin(a) * (110 + i * 18)).toFixed(1)}px`; }));
  pop(orb, at('questions', 0.4));
  sfx('ui/focus', at('questions', 0.15), 0.6);
}

// =====================================================================================
// 1 THE DREAM
// =====================================================================================
{
  const sc = scene('s1', 'band');
  header(sc, 's1', 1, '智能机器的梦想', 'The Dream of Intelligent Machines');
  // four legends: round vignettes appearing one by one
  const gL = add(sc, '<div class="abs" style="inset:0"></div>');
  tl.set(gL, { autoAlpha: 0 }, 0); tl.set(gL, { autoAlpha: 1 }, at('yanshi', -0.05)); tl.to(gL, { autoAlpha: 0, duration: 0.35 }, endOf('yin', -0.35));
  const kick = tx(gL, 960, 140, L('中国古代传说', 'Legends from ancient China'), { size: 38, cls: 'y' });
  rise(kick, at('yanshi', 0));
  const dancer = `<g transform="translate(0,4)">${person(K.coral)}</g><text class="note" x="160" y="40" font-size="40" fill="${K.yellow}">♪</text>`;
  const bird = `<g class="bird"><ellipse cx="100" cy="104" rx="52" ry="24" fill="${K.green}"/><path d="M60 96 h80 M60 112 h80" stroke="#5fb83f" stroke-width="4"/><polygon points="146,96 178,104 146,112" fill="${K.yellow}"/><circle cx="132" cy="98" r="5" fill="${K.deep}"/><polygon points="50,104 16,86 24,110" fill="#5fb83f"/><g class="wing"><polygon points="86,100 66,30 122,96" fill="#a6e57f"/></g></g>`;
  const ox = `<g class="ox"><rect x="40" y="70" width="110" height="60" rx="10" fill="${K.wood}"/><rect x="58" y="44" width="70" height="30" rx="6" fill="${K.yellow}"/><path d="M62 52 h62 M62 64 h62" stroke="#d9a21f" stroke-width="3"/><rect x="138" y="56" width="42" height="42" rx="10" fill="${K.wood}"/><path d="M146 58 l-8 -18 M172 58 l8 -18" stroke="${K.lav}" stroke-width="6" stroke-linecap="round"/><circle cx="166" cy="74" r="4" fill="${K.deep}"/>
    <g class="leg1"><rect x="50" y="124" width="16" height="44" rx="6" fill="${K.woodD}"/></g><g class="leg2"><rect x="74" y="124" width="16" height="44" rx="6" fill="${K.woodD}"/></g><g class="leg3"><rect x="110" y="124" width="16" height="44" rx="6" fill="${K.woodD}"/></g><g class="leg4"><rect x="132" y="124" width="16" height="44" rx="6" fill="${K.woodD}"/></g></g>`;
  const wine = `<g transform="translate(-10,4)">${robot(K.gold, K.coral)}</g><g class="cup"><path d="M150 112 h30 l-6 26 h-18z" fill="${K.lav}"/><rect x="158" y="138" width="6" height="14" fill="${K.lav}"/><rect x="150" y="150" width="22" height="5" rx="2" fill="${K.lav}"/><path d="M152 118 h26 l-2 8 h-22z" fill="${K.coral}"/></g><text class="note" x="20" y="44" font-size="38" fill="${K.yellow}">♫</text>`;
  const L4 = [['yanshi', '西周', 'Western Zhou', '偃师', 'Yan Shi', '能歌善舞的人偶', 'a singing, dancing figure', K.coral, dancer],
              ['luban', '春秋', 'Spring & Autumn', '鲁班', 'Lu Ban', '飞三天的竹鸟', 'a bamboo bird that flew 3 days', K.green, bird],
              ['zhuge', '三国', 'Three Kingdoms', '诸葛亮', 'Zhuge Liang', '运粮的“木牛流马”', 'the grain-carrying “wooden ox”', K.wood, ox],
              ['yin', '唐代', 'Tang dynasty', '殷文亮', 'Yin Wenliang', '会“劝酒”的机器人', 'a robot that urged guests to drink', K.gold, wine]];
  const XL = [300, 740, 1180, 1620], cards = [];
  L4.forEach(([id, ez, ee, nz, ne, dz, de, col, inner], i) => {
    const t0 = at(id, 0.05);
    const c = art(gL, XL[i], 410, 300, 300, `<circle cx="150" cy="150" r="140" fill="${K.navy}"/><circle cx="150" cy="150" r="140" fill="none" stroke="${col}" stroke-width="7"/><g transform="translate(35,30) scale(1.15)">${inner}</g>`);
    const era = pill(gL, XL[i], 220, L(ez, ee), col, K.dark, 26);
    const nm = tx(gL, XL[i], 580, L(nz, ne), { size: 50, w: 420, cls: 'h' });
    const ds = tx(gL, XL[i], 650, L(dz, de), { size: L(30, 25), w: 436, cls: 'm' });
    pop(c, t0); pop(era, t0 + 0.2); rise([nm, ds], t0 + 0.3);
    sfx('ui/tap-finger', t0 + 0.05, 0.45);
    cards.push(c);
    if (i < 3) to([c, era, nm, ds], at(L4[i + 1][0], 0), { opacity: 0.45, duration: 0.5 });
    const nt = q(c, '.note'); if (nt) bob(nt, 6, 3, i);
  });
  // part animation
  { const c = cards[0]; const a = q(c, '.armL'), b = q(c, '.armR'); sway(a, 50, 110, 40, 4); sway(b, 150, 110, 40, 4, 3.14); bob(c.firstElementChild, 4, 8); }
  { const c = cards[1]; const w = q(c, '.wing'); onFrame(t => w.setAttribute('transform', `translate(0 98) scale(1 ${(0.25 + 0.75 * Math.abs(Math.sin(t * 7))).toFixed(3)}) translate(0 -98)`)); const bd = q(c, '.bird'); onFrame(t => bd.setAttribute('transform', `translate(0 ${(Math.sin(t * 2.5) * 8).toFixed(2)})`)); }
  { const c = cards[2]; ['.leg1', '.leg4'].forEach(s => sway(q(c, s), 0, 0, 0, 0)); [['.leg1', 58], ['.leg2', 82], ['.leg3', 118], ['.leg4', 140]].forEach(([s, x], k) => sway(q(c, s), x, 126, 14, 5, k % 2 ? 0 : 3.14)); }
  { const c = cards[3]; sway(q(c, '.cup'), 160, 150, 12, 3); sway(q(c, '.armR'), 136, 124, 20, 3); }
  const legend = pill(gL, 960, 730, L('以上均为传说', 'These are legends'), K.yellow, K.dark, 34);
  pop(legend, at('yin', 3.6), { s: 1.6, ease: 'back.out(3)' });
  sfx('impact/brand-stamp', at('yin', 3.6), 0.5);

  // Hephaestus
  const gH = grp(sc, 'hephaestus', 'hephaestus');
  const ph = photo(gH, 'hephaestus.jpg', 160, 190, 700, 412, -2.5);
  cap(gH, 160, 630, 700, L('图1.1.1　古罗马浮雕：工匠之神赫菲斯托斯正在打造盾牌', 'Fig. 1.1.1  Ancient Roman relief: Hephaestus, god of craftsmen, forging a shield'));
  pop(ph, at('hephaestus', 0.05), { s: 0.7 });
  const hk = pill(gH, 1350, 170, L('古希腊神话', 'Greek mythology'), K.purple, '#fff', 26);
  const hn = tx(gH, 1350, 230, L('赫菲斯托斯', 'Hephaestus'), { size: 72, w: 900, cls: 'h y' });
  const hd = tx(gH, 1350, 330, L('火与工匠之神', 'God of fire and craftsmen'), { size: 34, w: 900, cls: 'm' });
  rise([hk, hn, hd], at('hephaestus', 0.3));
  const gs = [0, 1, 2].map(i => art(gH, 1170 + i * 180, 560, 170, 170, `<g>${robot(K.gold, '#fff6c8')}</g><circle class="sp" cx="${40 + i * 30}" cy="40" r="7" fill="#fff"/>`));
  pop(gs, at('hephaestus', 1.6), { stagger: 0.18 }); gs.forEach((g, i) => bob(g, 6, 2.4, i * 1.4));
  const hs = tx(gH, 1350, 670, L('用<span class="y">黄金</span>制成的自动仆人', 'Automatic servants made of <span class="y">gold</span>'), { size: 40, w: 900 });
  rise(hs, at('hephaestus', 2.2));
  sfx('magic/sparkle', at('hephaestus', 1.7), 0.45);

  // longing: legend cloud -> heart -> rocket
  const gG = grp(sc, 'longing', 'longing');
  const cloud = art(gG, 420, 420, 300, 240, `<path d="M70 180 C20 180 20 110 70 108 C66 60 130 40 150 82 C170 40 250 50 240 112 C290 116 286 180 236 180Z" fill="${K.lav}"/><g transform="translate(95,70) scale(.5)">${robot(K.muted)}</g>`);
  const heart = art(gG, 960, 420, 240, 240, `<path d="M120 210 C40 150 10 110 30 70 C50 30 100 34 120 70 C140 34 190 30 210 70 C230 110 200 150 120 210Z" fill="${K.coral}"/><path d="M60 72 C70 60 86 58 96 66" stroke="rgba(255,255,255,.4)" stroke-width="10" fill="none" stroke-linecap="round"/>`);
  const rocket = art(gG, 1500, 420, 220, 300, `<g class="rk"><path class="fl" d="M90 230 Q110 300 130 230Z" fill="${K.orange}"/><path d="M70 200 L40 240 L80 228Z M150 200 L180 240 L140 228Z" fill="${K.coral}"/><path d="M110 20 C160 60 160 170 140 230 H80 C60 170 60 60 110 20Z" fill="${K.lav}"/><path d="M110 20 C160 60 160 170 140 230 H112 V20Z" fill="${SH}"/><circle cx="110" cy="110" r="24" fill="${K.cyan}" stroke="${K.navy2}" stroke-width="8"/></g>`);
  const lw = [['传说', 'Legends', '并无事实考证', 'not historical fact'], ['向往', 'Longing', '对智能机器的向往', 'for intelligent machines'], ['探索', 'Exploration', '推动科学家不断探索', 'drives scientists forward']];
  [cloud, heart, rocket].forEach((a, i) => { pop(a, at('longing', 0.1 + i * 1.3)); const w = tx(gG, [420, 960, 1500][i], 600, L(lw[i][0], lw[i][1]), { size: 52, w: 460, cls: 'h ' + ['m', 'r', 'c'][i] }); const d = tx(gG, [420, 960, 1500][i], 672, L(lw[i][2], lw[i][3]), { size: 30, w: 460, cls: 'm' }); rise([w, d], at('longing', 0.3 + i * 1.3)); });
  const dash = art(gG, 960, 420, 1400, 40, `<path class="d1" d="M330 20 H560" stroke="#fff" stroke-width="7" stroke-dasharray="2 18" stroke-linecap="round"/><path class="d2" d="M850 20 H1080" stroke="#fff" stroke-width="7" stroke-dasharray="2 18" stroke-linecap="round"/>`);
  [q(dash, '.d1'), q(dash, '.d2')].forEach((d, i) => { tl.set(d, { opacity: 0 }, 0); to(d, at('longing', 1.0 + i * 1.3), { opacity: 1, duration: 0.4 }); });
  heart.style.transformOrigin = '50% 50%'; onFrame(t => { heart.style.scale = (1 + 0.06 * Math.max(0, Math.sin(t * 6))).toFixed(3); });
  const rk = q(rocket, '.rk'), fl = q(rocket, '.fl');
  onFrame(t => { const p = Math.max(0, t - at('longing', 4.4)); rk.setAttribute('transform', `translate(0 ${(-p * p * 160).toFixed(1)})`); fl.setAttribute('transform', `translate(110 230) scale(1 ${(0.7 + 0.5 * Math.abs(Math.sin(t * 20))).toFixed(2)}) translate(-110 -230)`); });
  sfx('transition/whoosh', at('longing', 4.4), 0.5);

  // Hero's automatic theater
  const gR = grp(sc, 'hero', 'hero');
  const stage = art(gR, 640, 450, 760, 570, `<rect x="40" y="40" width="680" height="380" rx="24" fill="${K.navy2}"/><rect x="40" y="400" width="680" height="40" rx="6" fill="${K.wood}"/>
    <g class="p1"><line x1="300" y1="40" x2="300" y2="190" stroke="#fff" stroke-width="3"/><g transform="translate(250,180) scale(.5)">${person(K.yellow)}</g></g>
    <g class="p2"><line x1="460" y1="40" x2="460" y2="170" stroke="#fff" stroke-width="3"/><g transform="translate(410,160) scale(.5)">${person(K.teal)}</g></g>
    <path d="M40 40 h120 q-40 190 0 380 h-120z" fill="${K.coral}"/><path d="M720 40 h-120 q40 190 0 380 h120z" fill="${K.coral}"/>
    <path d="M40 40 h680 v40 q-42 30 -85 0 q-42 30 -85 0 q-42 30 -85 0 q-42 30 -85 0 q-42 30 -85 0 q-42 30 -85 0 q-42 30 -85 0 q-42 30 -85 0z" fill="#e2435a"/>
    <g class="g1">${gear(240, 500, 56, 10, K.yellow)}</g><g class="g2">${gear(332, 520, 40, 8, K.orange)}</g><g class="pul"><circle cx="520" cy="500" r="40" fill="none" stroke="${K.lav}" stroke-width="10"/><circle cx="520" cy="500" r="8" fill="${K.lav}"/></g><line x1="560" y1="500" x2="560" y2="420" stroke="${K.lav}" stroke-width="5"/><rect x="545" y="540" width="30" height="24" rx="4" fill="${K.lav}"/><line x1="480" y1="500" x2="480" y2="552" stroke="${K.lav}" stroke-width="5"/>`);
  pop(stage, at('hero', 0.05), { s: 0.8 });
  rot(q(stage, '.g1'), 240, 500, t => t * 60); rot(q(stage, '.g2'), 332, 520, t => -t * 84); rot(q(stage, '.pul'), 520, 500, t => t * 50);
  sway(q(stage, '.p1'), 300, 40, 6, 2.2); sway(q(stage, '.p2'), 460, 40, 7, 1.9, 1.5);
  const hr = [pill(gR, 1440, 190, L('公元1世纪', '1st century AD'), K.cyan, K.dark, 28),
              tx(gR, 1440, 250, L('亚历山大里亚的希罗', 'Hero of Alexandria'), { size: L(56, 54), w: 820, cls: 'h' }),
              tx(gR, 1440, 335, L('数学家兼工程师', 'Mathematician and engineer'), { size: 32, w: 820, cls: 'm' }),
              tx(gR, 1440, 390, L('著作《自动装置的制作》', 'Book: <i>On Automaton-Making</i>'), { size: 34, w: 820, cls: 'c' })];
  rise(hr, at('hero', 0.3));
  const chips = [['杠杆', 'Levers', K.yellow], ['滑轮', 'Pulleys', K.orange], ['全自动', 'Fully automatic', K.teal]].map(([z, e, c], i) => pill(gR, 1220 + i * 220 + (i === 2 ? 30 : 0), 520, L(z, e), c, K.dark, 32));
  pop(chips, at('hero', 2.0), { stagger: 0.3 });
  sfx('container/card-snap', at('hero', 2.0), 0.4);

  // al-Jazari: an open book with the number 50
  const gJ = grp(sc, 'jazari', 'jazari');
  const book = art(gJ, 600, 470, 760, 520, `<ellipse cx="380" cy="470" rx="320" ry="26" fill="${SH}"/><path d="M380 90 Q250 40 60 70 V440 Q250 410 380 460Z" fill="#fff"/><path d="M380 90 Q510 40 700 70 V440 Q510 410 380 460Z" fill="${K.lav}"/>
    <g class="pg"><path d="M380 90 Q510 40 700 70 V440 Q510 410 380 460Z" fill="#f4f5ff"/></g>
    <g fill="${K.muted}"><rect x="110" y="130" width="200" height="12" rx="6"/><rect x="110" y="160" width="160" height="12" rx="6"/><rect x="110" y="190" width="190" height="12" rx="6"/></g>
    <g transform="translate(130,230)">${gear(60, 60, 50, 9, K.yellow)}${gear(140, 100, 34, 7, K.orange)}</g>
    <text class="n50" x="540" y="300" text-anchor="middle" font-size="190" font-weight="900" fill="${K.coral}" font-family="Nunito">0</text>`);
  pop(book, at('jazari', 0.05), { s: 0.8 });
  const pg = q(book, '.pg'), n50 = q(book, '.n50');
  onFrame(t => { const p = ((t - at('jazari', 0.6)) % 1.2 + 1.2) % 1.2 / 1.2; const on = t > at('jazari', 0.6) && t < at('jazari', 3.0); pg.setAttribute('transform', `translate(380 0) scale(${on ? Math.cos(p * Math.PI).toFixed(3) : 1} 1) translate(-380 0)`); n50.textContent = Math.round(50 * ease.out(prog(t, at('jazari', 0.8), 2.0))); });
  const jz = [pill(gJ, 1430, 170, L('1136–1206 · 阿拉伯博学者', '1136–1206 · Arab polymath'), K.orange, K.dark, 28),
              tx(gJ, 1430, 230, L('加扎利', 'Al-Jazari'), { size: 72, w: 760, cls: 'h' }),
              tx(gJ, 1430, 330, L('《精巧机械装置的知识之书》', '<i>The Book of Knowledge of<br>Ingenious Mechanical Devices</i>'), { size: L(34, 32), w: 760, cls: 'c' }),
              tx(gJ, 1430, 440, L('<span class="r">50</span> 种机械，制作步骤详尽', '<span class="r">50</span> machines, built step by step'), { size: 38, w: 760 })];
  rise(jz, at('jazari', 0.3), { stagger: 0.15 });
  const fa = pill(gJ, 1430, 560, L('“现代工程之父”', '“Father of modern engineering”'), K.yellow, K.dark, 34);
  pop(fa, at('jazari', 3.6), { s: 1.5, ease: 'back.out(3)' });
  sfx('progress/loading-tick', at('jazari', 0.8), 0.35); sfx('feedback/achievement', at('jazari', 3.6), 0.4);

  // robot band: manuscript + flat schematic
  const gB = grp(sc, 'band', 'band');
  const bp = photo(gB, 'robot-band.jpg', 110, 190, 620, 426, 2);
  cap(gB, 110, 650, 620, L('图1.1.2　加扎利的机器人乐团<br>左侧四位是由水力驱动的音乐机器人', 'Fig. 1.1.2  Al-Jazari’s robot band. The four figures on the left are water-powered musicians.'));
  pop(bp, at('band', 0.05), { s: 0.8 });
  const sch = art(gB, 1340, 450, 1000, 640, `<rect x="0" y="0" width="1000" height="640" rx="36" fill="${K.navy}"/>
    <g class="t1"><rect x="76" y="110" width="178" height="74" fill="${K.cyan}"/><path d="M70 70 v120 h190 v-120" fill="none" stroke="${K.lav}" stroke-width="10" stroke-linejoin="round"/></g>
    <path d="M300 230 v120 h210 v-120" fill="none" stroke="${K.lav}" stroke-width="10" stroke-linejoin="round"/><rect class="w2" x="305" y="340" width="200" height="5" fill="${K.cyan}"/>
    <g class="drops"></g><g class="jet"></g>
    <g class="wh">${gear(470, 470, 100, 12, K.yellow)}</g>
    <line x1="470" y1="470" x2="760" y2="350" stroke="${K.lav}" stroke-width="8" stroke-linecap="round"/>
    <g transform="translate(720,240) scale(1.05)"><g>${person(K.coral)}</g></g><g class="drum"><ellipse cx="760" cy="470" rx="70" ry="22" fill="${K.lav}"/><rect x="690" y="470" width="140" height="70" fill="${K.purple}"/><ellipse cx="760" cy="540" rx="70" ry="22" fill="${K.purple}"/></g>
    <g class="stick"><rect x="740" y="330" width="16" height="110" rx="8" fill="${K.wood}"/></g>`);
  pop(sch, at('band', 0.3), { s: 0.9 });
  const bl = [tx(gB, 1340 - 500 + 165, 150 + 70 + 160, L('① 水箱翻转', '① Tank tips'), { size: 30, w: 300 }),
              tx(gB, 1340 - 500 + 470, 130 + 600, L('② 水流推动叶轮', '② Water spins the wheel'), { size: L(30, 26), w: 360 }),
              tx(gB, 1340 - 500 + 760, 130 + 600, L('③ 玩偶演奏', '③ The figure plays'), { size: L(30, 26), w: 300 })];
  const tb = at('band', 0.8);
  bl.forEach((b, i) => pop(b, tb + i * 1.5, { s: 0.6 }));
  const t1 = q(sch, '.t1'), w2 = q(sch, '.w2'), wh = q(sch, '.wh'), stick = q(sch, '.stick');
  const drops = q(sch, '.drops'), jet = q(sch, '.jet'); const D = [], J = [];
  for (let i = 0; i < 7; i++) { D.push(S1(drops, 'circle', { r: 9, fill: K.cyan })); J.push(S1(jet, 'circle', { r: 8, fill: K.cyan })); }
  function S1(p, tag, a) { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; }
  onFrame(t => {
    const p = t - tb, tip = ease.inout(clamp(p / 0.8));
    t1.setAttribute('transform', `rotate(${(tip * 32).toFixed(2)} 260 190)`);
    D.forEach((d, i) => { const u = ((p - 0.6 - i * 0.07) % 0.5 + 0.5) % 0.5 / 0.5, on = p > 0.6 + i * 0.07 && p < 3; d.setAttribute('cx', 268 + u * 50); d.setAttribute('cy', 200 + u * u * 130); d.setAttribute('opacity', on ? 1 : 0); });
    const lvl = clamp((p - 0.8) / 1.2) * 70; w2.setAttribute('y', 345 - lvl); w2.setAttribute('height', lvl + 5);
    J.forEach((d, i) => { const u = ((p - 1.4 - i * 0.06) % 0.4 + 0.4) % 0.4 / 0.4, on = p > 1.4 + i * 0.06; d.setAttribute('cx', 470 - u * 20); d.setAttribute('cy', 352 + u * 40); d.setAttribute('opacity', on ? 1 : 0); });
    const sp = Math.max(0, p - 1.6); wh.setAttribute('transform', `rotate(${(sp < 1 ? sp * sp * 70 : 70 + (sp - 1) * 140).toFixed(1)} 470 470)`);
    const hit = p > 3.1 ? Math.abs(Math.sin((p - 3.1) * 7)) : 0; stick.setAttribute('transform', `rotate(${(-30 + hit * 34).toFixed(1)} 748 340)`);
  });
  sfx('transition/whoosh', tb, 0.35); sfx('ui/tap-finger', tb + 3.3, 0.5); sfx('ui/tap-finger', tb + 3.75, 0.4);
}

// =====================================================================================
// 2 FROM AUTOMATION TO AI
// =====================================================================================
{
  const sc = scene('s2', 'origin');
  header(sc, 's2', 2, '从自动化到人工智能', 'From Automation to AI');
  const gM = grp(sc, 'mech', 'mech');
  const gears = art(gM, 960, 330, 900, 300, `<g class="a">${gear(330, 150, 110, 12, K.yellow)}</g><g class="b">${gear(520, 120, 70, 9, K.orange)}</g><g class="c">${gear(640, 200, 56, 8, K.teal)}</g>`);
  pop(gears, at('mech', 0.1));
  rot(q(gears, '.a'), 330, 150, t => t * 40); rot(q(gears, '.b'), 520, 120, t => -t * 63 + 10); rot(q(gears, '.c'), 640, 200, t => t * 79);
  const mt = tx(gM, 960, 540, L('机械原理 → 机械自动化', 'Mechanics → automation'), { size: 52, cls: 'h' });
  rise(mt, at('mech', 0.6));
  const ms = [['steam', '蒸汽机', 'Steam engine', K.coral], ['engine', '内燃机', 'Combustion engine', K.orange], ['bolt', '电力', 'Electricity', K.yellow]];
  ms.forEach(([ic, z, e], i) => { const b = badge(gM, 600 + i * 360, 700, 52, ms[i][3], ic); const l = tx(gM, 600 + i * 360, 768, L(z, e), { size: 30, w: 360 }); pop(b, at('mech', 1.6 + i * 0.4)); rise(l, at('mech', 1.8 + i * 0.4)); });
  sfx('ui/tap-finger', at('mech', 1.6), 0.4);
  // limited: two bars
  const gT = grp(sc, 'limited', 'limited');
  const ax = add(gT, `<div class="abs" style="left:420px;top:760px;width:1080px;height:8px;border-radius:4px;background:${K.navy2}"></div>`);
  const b1 = add(gT, `<div class="abs" style="left:560px;top:600px;width:260px;height:160px;border-radius:24px 24px 0 0;background:${K.cyan}"></div>`);
  const b2 = add(gT, `<div class="abs" style="left:1100px;top:220px;width:260px;height:540px;border-radius:24px 24px 0 0;background:${K.pink}"></div>`);
  tl.set([b1, b2], { scaleY: 0, transformOrigin: '50% 100%' }, 0);
  to(b1, at('limited', 0.2), { scaleY: 1, duration: 0.9, ease: 'back.out(1.6)' }); to(b2, at('limited', 1.2), { scaleY: 1, duration: 1.1, ease: 'back.out(1.4)' });
  const r1 = art(gT, 690, 520, 150, 150, robot(K.lav)), r2 = art(gT, 1230, 140, 150, 150, brain);
  pop(r1, at('limited', 0.6)); pop(r2, at('limited', 1.8)); bob(r2, 8, 2);
  const l1 = tx(gT, 690, 790, L('自动化机器：<span class="c">单一、有限</span>', 'Machines: <span class="c">narrow, limited</span>'), { size: 34, w: 600 });
  const l2 = tx(gT, 1230, 790, L('人类：<span class="p">丰富而高超</span>', 'Humans: <span class="p">rich and powerful</span>'), { size: 34, w: 600 });
  rise(l1, at('limited', 0.6)); rise(l2, at('limited', 1.8));
  sfx('ui/focus', at('limited', 1.2), 0.4);
  // origin: a bulb lights up
  const gO = grp(sc, 'origin', 'origin');
  const bulb = art(gO, 960, 330, 260, 320, `<defs><radialGradient id="bulbHalo"><stop offset="0" stop-color="${K.yellow}" stop-opacity="0.8"/><stop offset="1" stop-color="${K.yellow}" stop-opacity="0"/></radialGradient></defs><circle class="halo" cx="130" cy="120" r="190" fill="url(#bulbHalo)" opacity="0"/><path d="M130 20 C70 20 40 70 50 112 C58 150 90 160 92 200 H168 C170 160 202 150 210 112 C220 70 190 20 130 20Z" fill="${K.lav}" class="glass"/><rect x="92" y="206" width="76" height="22" rx="8" fill="${K.muted}"/><rect x="100" y="232" width="60" height="20" rx="8" fill="${K.muted}"/><path d="M110 200 V140 L130 120 L150 140 V200" stroke="${K.orange}" stroke-width="6" fill="none"/>`);
  pop(bulb, at('origin', 0.1));
  const glass = q(bulb, '.glass'), halo = q(bulb, '.halo');
  tl.to(glass, { attr: { fill: K.yellow }, duration: 0.3 }, at('origin', 1.6)); tl.to(halo, { attr: { opacity: 0.6 }, duration: 0.4 }, at('origin', 1.6));
  const oq = tx(gO, 960, 540, L('如何让机器拥有类似人的智能？', 'How can machines gain human-like intelligence?'), { size: 52, cls: 'h' });
  const os = pill(gO, 960, 650, L('人工智能思想的源头', 'Where the idea of AI began'), K.yellow, K.dark, 36);
  rise(oq, at('origin', 0.5)); pop(os, at('origin', 2.4), { s: 1.4, ease: 'back.out(3)' });
  sfx('ui/toggle-on', at('origin', 1.6), 0.55); sfx('magic/sparkle', at('origin', 2.4), 0.4);
}

// =====================================================================================
// 2b Intelligence; animals vs humans
// =====================================================================================
{
  const sc = scene('intel', 'animals');
  const gI = grp(sc, 'intel', 'intel');
  const df = tx(gI, 960, 130, L('“智能”：生物所具备的<span class="y">一般性精神能力</span>', '“Intelligence”: the <span class="y">general mental ability</span> of living things'), { size: 48, cls: 'h' });
  rise(df, at('intel', 0.1));
  const br = art(gI, 960, 540, 280, 280, brain, '0 0 200 200');
  pop(br, at('intel', 0.6)); bob(br, 8, 1.6);
  const ab = L(['推理', '理解', '计划', '解决问题', '抽象思维', '表达意念', '语言', '学习'], ['Reasoning', 'Understanding', 'Planning', 'Problem-solving', 'Abstract thought', 'Expressing ideas', 'Language', 'Learning']);
  const chips = ab.map((a, i) => pill(gI, 960, 520, a, COLS[i % 7], K.dark, 30));
  chips.forEach((c, i) => { onFrame(t => { const ang = -Math.PI / 2 + i * Math.PI / 4 + (t - at('intel')) * 0.12; c.style.translate = `${(Math.cos(ang) * 470).toFixed(1)}px ${(Math.sin(ang) * 250).toFixed(1)}px`; }); });
  pop(chips, at('intel', 1.4), { stagger: 0.18 });
  sfx('ui/tap-finger', at('intel', 1.4), 0.4);
  const gA = grp(sc, 'animals', 'animals');
  const fox = `<ellipse cx="100" cy="190" rx="60" ry="7" fill="${SH}"/><path d="M40 170 Q20 120 60 110 L140 110 Q170 120 160 170Z" fill="${K.orange}"/><path d="M150 160 Q200 150 190 110 Q180 140 150 140Z" fill="${K.orange}"/><path d="M186 112 l6 -8 l-2 12z" fill="#fff"/>
    <path d="M50 40 L70 90 L130 90 L150 40 L120 66 H80Z" fill="${K.orange}"/><path d="M60 80 L100 130 L140 80Z" fill="${K.orange}"/><path d="M70 90 L100 130 L84 92Z M130 90 L100 130 L116 92Z" fill="#fff"/><circle cx="86" cy="86" r="5" fill="${K.deep}"/><circle cx="114" cy="86" r="5" fill="${K.deep}"/><circle cx="100" cy="128" r="6" fill="${K.deep}"/>`;
  const fa = art(gA, 560, 400, 300, 300, fox, '0 0 200 200');
  const hu = art(gA, 1360, 420, 300, 300, person(K.cyan), '0 0 200 200');
  const thought = art(gA, 1560, 210, 220, 160, `<circle cx="20" cy="140" r="10" fill="${K.lav}"/><circle cx="44" cy="116" r="16" fill="${K.lav}"/><path d="M60 90 C40 90 40 50 70 50 C74 20 130 14 140 40 C170 26 210 50 196 86 C214 110 180 134 160 120 C140 140 90 136 86 116 C64 124 50 104 60 90Z" fill="${K.lav}"/><polygon points="96,96 112,64 128,96" fill="${K.coral}"/><rect x="134" y="66" width="28" height="28" rx="4" fill="${K.teal}"/><circle cx="82" cy="76" r="13" fill="${K.yellow}"/>`);
  pop(fa, at('animals', 0.1)); pop(hu, at('animals', 1.8)); pop(thought, at('animals', 2.6), { origin: '0% 100%' });
  bob(fa, 5, 2.4); bob(thought, 6, 1.8);
  const ta = tx(gA, 560, 590, L('动物', 'Animals'), { size: 48, w: 600, cls: 'h o' }), td = tx(gA, 560, 660, L('控制肢体、追踪猎物、逃离风险<br>甚至学习、组织、规划', 'Control movement, track prey, escape danger,<br>even learn and plan'), { size: 30, w: 760, cls: 'm' });
  const th = tx(gA, 1360, 610, L('人类', 'Humans'), { size: 48, w: 600, cls: 'h c' }), thd = tx(gA, 1360, 680, L('更加高级和全面<br>尤其擅长<span class="y">抽象思维</span>', 'More advanced and complete,<br>especially in <span class="y">abstract thought</span>'), { size: 32, w: 700 });
  rise([ta, td], at('animals', 0.4)); rise([th, thd], at('animals', 2.0));
  sfx('ui/tap-finger', at('animals', 0.1), 0.4); sfx('magic/sparkle', at('animals', 2.6), 0.4);
}

// =====================================================================================
// 2c McCarthy, quote, computation
// =====================================================================================
{
  const sc = scene('mccarthy', 'compute');
  const gC = add(sc, '<div class="abs" style="inset:0"></div>');
  tl.set(gC, { autoAlpha: 1 }, 0); tl.to(gC, { autoAlpha: 0, duration: 0.35 }, endOf('quote', -0.35));
  const ring = art(gC, 470, 440, 520, 520, `<circle cx="260" cy="260" r="250" fill="none" stroke="${K.yellow}" stroke-width="10" stroke-dasharray="40 26" class="rr"/>`);
  const ph = add(gC, `<div class="abs" style="left:250px;top:220px;width:440px;height:440px;border-radius:50%;overflow:hidden;border:12px solid #fff;box-shadow:0 18px 0 rgba(8,9,30,.4)"><img src="../common/assets/mccarthy.jpg" style="width:100%;height:100%;object-fit:cover"></div>`);
  pop([ring, ph], at('mccarthy', 0.05)); rot(q(ring, '.rr'), 260, 260, t => t * 12);
  cap(gC, 170, 700, 600, L('图1.1.3　约翰·麦卡锡（1927–2011）', 'Fig. 1.1.3  John McCarthy (1927–2011)'), 'center');
  const nm = [pill(gC, 1300, 220, L('美国计算机学家', 'American computer scientist'), K.cyan, K.dark, 28), tx(gC, 1300, 280, L('约翰·麦卡锡', 'John McCarthy'), { size: 80, w: 900, cls: 'h' }),
              tx(gC, 1300, 400, L('提出了<span class="y">“人工智能”</span>一词', 'Coined the term<br><span class="y">“artificial intelligence”</span>'), { size: 46, w: 900 })];
  rise(nm, at('mccarthy', 0.3), { stagger: 0.15 });
  out(nm, endOf('mccarthy', -0.3), { y: -20, dur: 0.3 });
  const bub = add(gC, `<div class="abs" style="left:880px;top:200px;width:880px;padding:46px 54px;border-radius:40px;background:#fff;color:${K.dark};font-size:${L(46, 42)}px;font-weight:800;line-height:1.45">
     ${L('“人工智能是制造<span style="color:#e2435a">智能机器</span>的科学与工程，尤其是指<span style="color:#e2435a">智能的计算机程序</span>。”', '“The science and engineering of making <span style="color:#e2435a">intelligent machines</span>, especially <span style="color:#e2435a">intelligent computer programs</span>.”')}
     <div style="font-size:30px;color:#666a99;margin-top:18px">— ${L('约翰·麦卡锡', 'John McCarthy')}</div>
     <svg style="position:absolute;left:-46px;top:150px" width="60" height="60" viewBox="0 0 60 60"><path d="M60 0 L0 30 L60 60Z" fill="#fff"/></svg></div>`);
  pop(bub, at('quote', 0.1), { s: 0.5, origin: '0% 50%' });
  const hard = pill(gC, 1320, 620, L('比制造自动化机器<b>更高、更难</b>', 'Far <b>higher and harder</b> than automatic machines'), K.yellow, K.dark, 32);
  pop(hard, at('quote', 2.6));
  sfx('container/modal-open', at('quote', 0.1), 0.45);
  // compute
  const gP = grp(sc, 'compute', 'compute');
  const b1 = art(gP, 420, 380, 300, 300, brain, '0 0 200 200'), cp = art(gP, 1500, 380, 300, 300, computer, '0 0 200 200');
  const mid = art(gP, 960, 380, 300, 260, `<g class="ga">${gear(110, 120, 70, 10, K.yellow)}</g><g class="gb">${gear(210, 150, 46, 8, K.teal)}</g>`);
  pop(b1, at('compute', 0.1)); pop(mid, at('compute', 0.7)); pop(cp, at('compute', 1.3));
  rot(q(mid, '.ga'), 110, 120, t => t * 70); rot(q(mid, '.gb'), 210, 150, t => -t * 105);
  const arr = art(gP, 960, 380, 1300, 60, `<path class="a1" d="M190 30 H380" stroke="#fff" stroke-width="10" stroke-dasharray="4 22" stroke-linecap="round"/><path class="a2" d="M920 30 H1110" stroke="#fff" stroke-width="10" stroke-dasharray="4 22" stroke-linecap="round"/>`);
  qa(arr, 'path').forEach((p, i) => { onFrame(t => p.setAttribute('stroke-dashoffset', (-t * 60).toFixed(1))); tl.set(p, { opacity: 0 }, 0); to(p, at('compute', 0.5 + i * 0.6), { opacity: 1, duration: 0.3 }); });
  const lbs = [[420, '人的思维过程', 'Human thinking', 'p'], [960, '计算', 'Computation', 'y'], [1500, '机器复现', 'A machine reproduces it', 'c']].map(([x, z, e, c], i) => { const l = tx(gP, x, 570, L(z, e), { size: 42, w: 520, cls: 'h ' + c }); rise(l, at('compute', 0.3 + i * 0.6)); return l; });
  const eq = tx(gP, 960, 700, L('人的思维过程，可以表示为<span class="y">计算过程</span>', 'Human thinking can be represented as <span class="y">computation</span>'), { size: 40 });
  rise(eq, at('compute', 2.4));
  sfx('magic/ai-process', at('compute', 0.7), 0.35);
}

// =====================================================================================
// Definition, keys, quiz
// =====================================================================================
{
  const sc = scene('def', 'quiz2');
  const gD = add(sc, '<div class="abs" style="inset:0"></div>');
  tl.to(gD, { autoAlpha: 0, duration: 0.35 }, endOf('keys', -0.35));
  const card = add(gD, `<div class="card" style="left:210px;top:150px;width:1500px;height:300px"></div>`);
  const k = pill(gD, 960, 120, L('人工智能的定义', 'Defining AI'), K.yellow, K.dark, 32);
  const d = tx(gD, 960, L(240, 210), L('人工智能是探讨用<span class="c">计算机</span><br><span class="y">模拟人类智能行为</span>的科学', 'AI is the science of using <span class="c">computers</span><br>to <span class="y">simulate human intelligent behavior</span>'), { size: L(72, 64), cls: 'h', lh: 1.3 });
  pop(card, at('def', 0.05), { s: 0.9 }); pop(k, at('def', 0.2)); rise(d, at('def', 0.4));
  sfx('container/card-snap', at('def', 0.1), 0.4);
  const kc = art(gD, 560, 640, 200, 200, computer, '0 0 200 200'), kb = art(gD, 1360, 640, 200, 200, brain, '0 0 200 200');
  const kt1 = tx(gD, 560, 760, L('<span class="c">实现手段：计算</span>', '<span class="c">The means: computation</span>'), { size: 38, w: 700, cls: 'h' });
  const kt2 = tx(gD, 1360, 760, L('<span class="y">“需要动脑子”的智能行为</span>', '<span class="y">Behavior that takes brainpower</span>'), { size: 38, w: 700, cls: 'h' });
  const bhRow = add(gD, `<div class="abs" style="left:1360px;top:830px;display:flex;gap:14px"></div>`); gsap.set(bhRow, { xPercent: -50 });
  const bh = L(['感知', '记忆', '推理', '动作'], ['perceive', 'remember', 'reason', 'act']).map((b, i) => add(bhRow, `<span class="pill" style="background:${COLS[(i + 2) % 7]};color:${K.dark};font-size:28px">${b}</span>`));
  pop(kc, at('keys', 0.1)); rise(kt1, at('keys', 0.4)); pop(kb, at('keys', 1.6)); rise(kt2, at('keys', 1.9)); pop(bh, at('keys', 2.4), { stagger: 0.12 });
  sfx('ui/tap-finger', at('keys', 0.1), 0.4); sfx('ui/tap-finger', at('keys', 1.6), 0.4);
  // quiz
  const gQ = add(sc, '<div class="abs" style="inset:0"></div>');
  tl.set(gQ, { autoAlpha: 0 }, 0); tl.set(gQ, { autoAlpha: 1 }, at('quiz1', -0.05));
  const qk = pill(gQ, 960, 120, L('想一想：这算人工智能吗？', 'Quick check: is this AI?'), K.coral, '#fff', 34);
  pop(qk, at('quiz1', 0.05));
  const theater = art(gQ, 520, 430, 420, 320, `<rect x="20" y="20" width="380" height="230" rx="18" fill="${K.navy2}"/><rect x="20" y="236" width="380" height="24" fill="${K.wood}"/><path d="M20 20 h70 q-24 110 0 230 h-70z M400 20 h-70 q24 110 0 230 h70z" fill="${K.coral}"/><g class="pp"><line x1="210" y1="20" x2="210" y2="110" stroke="#fff" stroke-width="3"/><g transform="translate(170,100) scale(.4)">${person(K.yellow)}</g></g><g class="gg">${gear(130, 290, 34, 8, K.yellow)}</g>`);
  sway(q(theater, '.pp'), 210, 20, 7, 2.2); rot(q(theater, '.gg'), 130, 290, t => t * 70);
  const vehicles = art(gQ, 1400, 430, 520, 320, `<g class="car"><rect x="20" y="200" width="200" height="60" rx="20" fill="${K.cyan}"/><path d="M60 200 l30 -46 h70 l30 46z" fill="#7fd8ff"/><circle cx="70" cy="262" r="22" fill="${K.deep}"/><circle cx="170" cy="262" r="22" fill="${K.deep}"/></g>
    <rect x="300" y="210" width="190" height="50" rx="10" fill="${K.yellow}"/><circle cx="330" cy="266" r="18" fill="${K.deep}"/><circle cx="460" cy="266" r="18" fill="${K.deep}"/><rect x="340" y="170" width="60" height="44" rx="8" fill="${K.orange}"/>
    <g class="boom"><rect x="370" y="176" width="180" height="16" rx="8" fill="${K.orange}"/><line x1="540" y1="190" x2="540" y2="250" stroke="#fff" stroke-width="3"/><rect x="528" y="248" width="24" height="18" fill="${K.lav}"/></g>`);
  const carG = q(vehicles, '.car'); onFrame(t => carG.setAttribute('transform', `translate(${(Math.sin(t * 1.3) * 18).toFixed(1)} 0)`));
  rot(q(vehicles, '.boom'), 380, 184, t => -18 + Math.sin(t * 1.1) * 10);
  pop(theater, at('quiz1', 0.4)); pop(vehicles, at('quiz2', 0.3));
  const q1 = tx(gQ, 520, 620, L('希罗的木偶剧院', 'Hero’s puppet theater'), { size: 44, w: 700, cls: 'h' }), q1r = tx(gQ, 520, 685, L('机械实现，没有<span class="c">计算</span>', 'Mechanical: no <span class="c">computation</span>'), { size: 32, w: 700, cls: 'm' });
  const q2 = tx(gQ, 1400, 620, L('汽车行驶、吊车移动吊臂', 'A car driving, a crane lifting'), { size: 44, w: 760, cls: 'h' }), q2r = tx(gQ, 1400, 685, L('简单功能，不算<span class="y">智能行为</span>', 'Simple functions: not <span class="y">intelligent behavior</span>'), { size: 32, w: 760, cls: 'm' });
  rise([q1, q1r], at('quiz1', 0.7)); rise([q2, q2r], at('quiz2', 0.6));
  const st1 = add(gQ, `<div class="abs" style="left:620px;top:250px;padding:10px 30px;border:8px solid ${K.red};border-radius:18px;color:${K.red};font-size:64px;font-weight:900;transform-origin:50% 50%">${L('不算', 'NOT AI')}</div>`);
  const st2 = add(gQ, `<div class="abs" style="left:1540px;top:250px;padding:10px 30px;border:8px solid ${K.red};border-radius:18px;color:${K.red};font-size:64px;font-weight:900">${L('不算', 'NOT AI')}</div>`);
  [[st1, 'quiz1', 2.4], [st2, 'quiz2', 2.2]].forEach(([s, id, o]) => { tl.set(s, { opacity: 0, scale: 2.2, rotation: -14 }, 0); tl.to(s, { opacity: 1, scale: 1, rotation: -12, duration: 0.35, ease: 'power3.in' }, at(id, o)); sfx('impact/brand-stamp', at(id, o + 0.3), 0.55); });
}

// =====================================================================================
// behavior vs process
// =====================================================================================
{
  const sc = scene('behavior', 'behavior2');
  const k = pill(sc, 960, 110, L('模拟“行为”，而非“过程”', 'Simulate the behavior, not the process'), K.teal, K.dark, 32);
  pop(k, at('behavior', 0.05));
  const box = art(sc, 960, 390, 360, 330, `<path d="M60 90 L180 40 L300 90 L180 140Z" fill="#2b2f66"/><path d="M60 90 L180 140 V300 L60 250Z" fill="${K.dark}"/><path d="M300 90 L180 140 V300 L300 250Z" fill="#171a45"/><text class="q1" x="110" y="230" font-size="64" font-weight="900" fill="${K.purple}" font-family="Nunito">?</text><text class="q2" x="220" y="220" font-size="52" font-weight="900" fill="${K.pink}" font-family="Nunito">?</text>`);
  pop(box, at('behavior', 0.3)); bob(q(box, '.q1'), 6, 3); bob(q(box, '.q2'), 6, 3.4, 1);
  const inp = art(sc, 520, 410, 200, 200, person(K.orange), '0 0 200 200');
  const outp = art(sc, 1420, 410, 220, 220, `<circle cx="110" cy="110" r="100" fill="${K.yellow}"/>${crescent(110, 110, 100)}<path d="M60 112 l34 32 l62 -70" stroke="${K.dark}" stroke-width="18" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
  pop(inp, at('behavior', 0.1)); pop(outp, at('behavior', 1.2));
  const fl = art(sc, 960, 410, 1100, 40, `<path d="M90 20 H330" stroke="#fff" stroke-width="10" stroke-dasharray="4 22" stroke-linecap="round" class="f"/><path d="M770 20 H1010" stroke="${K.yellow}" stroke-width="10" stroke-dasharray="4 22" stroke-linecap="round" class="f"/>`);
  qa(fl, '.f').forEach(p => onFrame(t => p.setAttribute('stroke-dashoffset', (-t * 60).toFixed(1))));
  inn(fl, at('behavior', 0.8), { y: 0 });
  const lp = tx(sc, 880, 590, L('智能过程：极为复杂<br>至今未完全了解', 'The intelligent process:<br>very complex, not fully understood'), { size: 34, w: 700, cls: 'm' });
  const lo = tx(sc, 1420, 560, L('<span class="y">智能行为</span><br>外在表现', '<span class="y">Intelligent behavior</span><br>what we can see'), { size: 32, w: 500 });
  rise(lo, at('behavior', 1.5)); rise(lp, at('behavior', 2.8));
  out([lp, lo], endOf('behavior', -0.3), { y: 0, dur: 0.3 });
  sfx('ui/focus', at('behavior', 2.8), 0.4);
  // mainstream: a computer reproduces the visible behavior
  const cp = art(sc, 1420, 700, 200, 200, computer, '0 0 200 200');
  pop(cp, at('behavior2', 0.3));
  const cl = add(sc, `<div class="abs" style="left:1420px;top:470px;width:8px;height:150px;margin-left:-4px;border-radius:4px;background:repeating-linear-gradient(${K.yellow} 0 14px, transparent 14px 28px)"></div>`);
  inn(cl, at('behavior2', 0.5), { y: -20 });
  const m1 = pill(sc, 1420, 820, L('主流：模拟智能行为', 'Mainstream: simulate the behavior'), K.yellow, K.dark, 30);
  pop(m1, at('behavior2', 1.0));
  const m2 = tx(sc, 960, 700, L('理解智能过程 → <span class="c">关键启发</span>', 'Understanding the process → <span class="c">key inspiration</span>'), { size: 34, w: 760 });
  rise(m2, at('behavior2', 3.0));
  sfx('feedback/success-chime', at('behavior2', 1.0), 0.4);
}

// =====================================================================================
// 3 CONCEPTS
// =====================================================================================
{
  const sc = scene('s3', 'c4');
  header(sc, 's3', 3, '区分易混淆的概念', 'Concepts Often Confused with AI');
  // c1: appliances were once amazing
  const g1 = grp(sc, 'c1', 'c1');
  const t1 = tx(g1, 960, 120, L('“智能”没有绝对标准', 'No fixed standard for “intelligent”'), { size: 54, cls: 'h' });
  rise(t1, at('c1', 0.05));
  const app = [
    ['电饭锅', 'Rice cooker', `<rect x="36" y="80" width="128" height="94" rx="32" fill="#fff"/><path d="M40 88 Q100 26 160 88Z" fill="${K.lav}"/><rect x="90" y="40" width="20" height="10" rx="5" fill="${K.muted}"/><rect x="86" y="112" width="28" height="18" rx="6" fill="${K.coral}"/>`],
    ['计算器', 'Calculator', `<rect x="52" y="24" width="96" height="152" rx="18" fill="${K.purple}"/><rect x="66" y="40" width="68" height="34" rx="7" fill="#d8f5ff"/>${[0, 1, 2].map(r => [0, 1, 2].map(c => `<rect x="${68 + c * 23}" y="${88 + r * 26}" width="17" height="18" rx="4" fill="${K.lav}"/>`).join('')).join('')}`],
    ['电吹风', 'Hair dryer', `<circle cx="80" cy="80" r="50" fill="${K.coral}"/><rect x="110" y="56" width="70" height="48" rx="10" fill="${K.coral}"/><circle cx="80" cy="80" r="22" fill="${K.deep}"/><rect x="62" y="116" width="32" height="70" rx="12" fill="#e2435a"/>`],
    ['电风扇', 'Electric fan', `<rect x="94" y="110" width="12" height="60" fill="${K.muted}"/><ellipse cx="100" cy="178" rx="44" ry="10" fill="${K.muted}"/><g class="bl"><ellipse cx="100" cy="56" rx="14" ry="44" fill="${K.cyan}"/><ellipse cx="100" cy="56" rx="14" ry="44" fill="${K.cyan}" transform="rotate(120 100 100)"/><ellipse cx="100" cy="56" rx="14" ry="44" fill="${K.cyan}" transform="rotate(240 100 100)"/></g><circle cx="100" cy="100" r="14" fill="${K.lav}"/>`]];
  const AX = [390, 770, 1150, 1530], apps = [];
  app.forEach(([z, e, inner], i) => {
    const a = art(g1, AX[i], 420, 240, 240, `<circle cx="120" cy="120" r="115" fill="${K.navy}"/><g transform="translate(20,20)">${inner}</g><g class="spk"><path d="M200 30 l6 14 l14 6 l-14 6 l-6 14 l-6 -14 l-14 -6 l14 -6z" fill="${K.yellow}"/><path d="M30 190 l4 9 l9 4 l-9 4 l-4 9 l-4 -9 l-9 -4 l9 -4z" fill="${K.yellow}"/></g>`);
    const l = tx(g1, AX[i], 560, L(z, e), { size: 36, w: 360, cls: 'h' });
    pop(a, at('c1', 0.5 + i * 0.2)); rise(l, at('c1', 0.6 + i * 0.2)); apps.push(a);
    const sp = q(a, '.spk'); tl.set(sp, { opacity: 1 }, 0); to(sp, at('c1', 3.0), { opacity: 0, duration: 0.5 });
    if (i === 3) rot(q(a, '.bl'), 100, 100, t => t * 400);
  });
  const w1 = pill(g1, 960, 660, L('刚发明时：好神奇！', 'When new: amazing!'), K.yellow, K.dark, 36);
  const w2 = pill(g1, 960, 660, L('如今：习以为常', 'Today: ordinary'), K.muted, K.dark, 36);
  pop(w1, at('c1', 1.4)); out(w1, at('c1', 2.9), { y: 0, dur: 0.3 }); pop(w2, at('c1', 3.2));
  to(apps, at('c1', 3.0), { filter: 'grayscale(1) brightness(.75)', duration: 0.6 });
  sfx('magic/sparkle', at('c1', 1.4), 0.4); sfx('transition/dissolve', at('c1', 3.0), 0.3);
  // c1b: how much AI is inside
  const g2 = grp(sc, 'c1b', 'c1b');
  const mach = art(g2, 620, 450, 420, 460, `<ellipse cx="210" cy="440" rx="170" ry="14" fill="${SH}"/>
    <rect class="l1" x="60" y="300" width="300" height="130" rx="28" fill="${K.muted}"/><g class="l1">${gear(150, 365, 40, 8, K.lav)}${gear(250, 365, 30, 7, K.lav)}</g>
    <rect class="l2" x="80" y="180" width="260" height="110" rx="26" fill="${K.cyan}"/><path class="l2" d="M110 235 h50 v-20 h40 v40 h40 v-20 h60" stroke="${K.deep}" stroke-width="7" fill="none"/>
    <rect class="l3" x="110" y="60" width="200" height="110" rx="26" fill="${K.yellow}"/><g class="l3">${brain.replace(/<path/g, '<path transform="translate(150,72) scale(.42)"')}</g>`);
  const L3 = [['.l1', '机械设计', 'Mechanical design', K.muted, 365], ['.l2', '电路控制', 'Circuits', K.cyan, 235], ['.l3', '人工智能（计算）', 'AI (computation)', K.yellow, 115]];
  L3.forEach(([s, z, e, c, y], i) => { const els = qa(mach, s); inn(els, at('c1b', 0.2 + i * 0.5), { y: -80, dur: 0.6, ease: 'bounce.out', stagger: 0 }); const l = tx(g2, 880, y + 225 - 26, L(z, e), { size: 38, w: 600, align: 'left', col: c, cls: 'h' }); rise(l, at('c1b', 0.5 + i * 0.5)); sfx('impact/drop-thud', at('c1b', 0.6 + i * 0.5), 0.3); });
  const hm = pill(g2, 1120, 730, L('它有多少人工智能成分？', 'How much AI is inside?'), K.yellow, K.dark, 38);
  pop(hm, at('c1b', 2.8));
  const one = tx(g2, 960, 120, L('人工智能是实现智能机器的<span class="y">一种</span>方式', 'AI is <span class="y">one</span> way to build smart machines'), { size: 46, cls: 'h' });
  rise(one, at('c1b', 0.05));
  // c2: automation vs AI with a robot arm
  const g3 = grp(sc, 'c2', 'c2');
  const arm = art(g3, 960, 470, 420, 420, `<rect x="140" y="360" width="140" height="40" rx="12" fill="${K.muted}"/><g class="s1"><rect x="196" y="190" width="28" height="180" rx="14" fill="${K.orange}"/><g class="s2"><rect x="196" y="80" width="28" height="130" rx="14" fill="${K.coral}" transform="rotate(50 210 200)"/></g></g><circle cx="210" cy="365" r="22" fill="${K.deep}"/><circle class="ball" cx="330" cy="340" r="26" fill="${K.teal}"/>`);
  pop(arm, at('c2', 0.1)); sway(q(arm, '.s1'), 210, 365, 14, 1.6);
  const a1 = tx(g3, 420, 300, L('自动化', 'Automation'), { size: 60, w: 600, cls: 'h t' }), a1d = tx(g3, 420, 390, L('机械的外在动作<br>可用机械设计实现', 'Physical motion,<br>can be purely mechanical'), { size: 34, w: 600, cls: 'm' });
  const a2 = tx(g3, 1500, 300, L('人工智能', 'AI'), { size: 60, w: 600, cls: 'h y' }), a2d = tx(g3, 1500, 390, L('模拟智能行为<br>应用远不止机器人', 'Simulates intelligent behavior,<br>far beyond robots'), { size: 34, w: 600, cls: 'm' });
  rise([a1, a1d], at('c2', 0.4)); rise([a2, a2d], at('c2', 1.6));
  const sk = [pill(g3, 1500, 540, L('规划抓取', 'Plan the grasp'), K.yellow, K.dark, 32), pill(g3, 1500, 610, L('学习抓取', 'Learn the grasp'), K.yellow, K.dark, 32)];
  pop(sk, at('c2', 3.2), { stagger: 0.3 }); sfx('ui/tap-finger', at('c2', 3.2), 0.4);
  // c3: machine intelligence vs AI
  const g4 = grp(sc, 'c3', 'c3');
  const ven = art(g4, 960, 460, 1000, 500, `<circle cx="380" cy="250" r="230" fill="${K.cyan}" opacity=".85"/><circle cx="620" cy="250" r="230" fill="${K.yellow}" opacity=".85" style="mix-blend-mode:screen"/><g transform="translate(640,150) scale(.8)">${person(K.coral)}</g>`);
  pop(ven, at('c3', 0.1), { s: 0.6 });
  const v1 = tx(g4, 725, L(430, 410), L('机器智能', 'Machine<br>intelligence'), { size: L(50, 38), w: 260, cls: 'h', col: K.dark }), v2 = tx(g4, 1180, 690, L('人工智能', 'AI'), { size: 50, w: 400, cls: 'h' });
  rise([v1, v2], at('c3', 0.5));
  const c3a = tx(g4, 960, 110, L('常常互换使用，但<span class="y">人工智能更强调模拟人类</span>', 'Often used interchangeably, but <span class="y">AI stresses copying humans</span>'), { size: 44, cls: 'h' });
  rise(c3a, at('c3', 1.4));
  const c3b = tx(g4, 960, 790, L('机器智能：表现得有智能即可', 'Machine intelligence: just act intelligently'), { size: 30, w: 700, cls: 'c' });
  rise(c3b, at('c3', 3.0));
  // c4: internet, big data, AI co-evolving
  const g5 = grp(sc, 'c4', 'c4');
  const sys = art(g5, 960, 450, 900, 560, `<ellipse cx="450" cy="300" rx="380" ry="200" fill="none" stroke="${K.navy2}" stroke-width="6" stroke-dasharray="10 14"/>
    <g class="ai"><rect x="390" y="230" width="120" height="120" rx="22" fill="${K.yellow}"/>${[0, 1, 2, 3].map(i => `<rect x="${404 + i * 26}" y="214" width="12" height="18" rx="4" fill="${K.yellow}"/><rect x="${404 + i * 26}" y="348" width="12" height="18" rx="4" fill="${K.yellow}"/>`).join('')}<text x="450" y="306" text-anchor="middle" font-size="52" font-weight="900" fill="${K.dark}" font-family="Nunito">AI</text></g>
    <g class="net"><circle cx="0" cy="0" r="80" fill="${K.cyan}"/>${crescent(0, 0, 80)}<path d="M-80 0 H80 M0 -80 V80 M-56 -56 Q0 -20 56 -56 M-56 56 Q0 20 56 56" stroke="#fff" stroke-width="5" fill="none" opacity=".7"/></g>
    <g class="dat"><ellipse cx="0" cy="-50" rx="70" ry="22" fill="${K.green}"/><rect x="-70" y="-50" width="140" height="100" fill="${K.green}"/><ellipse cx="0" cy="50" rx="70" ry="22" fill="#5fb83f"/><ellipse cx="0" cy="-50" rx="70" ry="22" fill="#a6e57f"/><path d="M-70 0 Q0 26 70 0" stroke="#5fb83f" stroke-width="6" fill="none"/></g>`);
  pop(sys, at('c4', 0.1), { s: 0.7 });
  const net = q(sys, '.net'), dat = q(sys, '.dat');
  onFrame(t => { const a = (t - at('c4')) * 0.5; net.setAttribute('transform', `translate(${(450 + Math.cos(a + 3.14) * 380).toFixed(1)} ${(300 + Math.sin(a + 3.14) * 200).toFixed(1)})`); dat.setAttribute('transform', `translate(${(450 + Math.cos(a) * 380).toFixed(1)} ${(300 + Math.sin(a) * 200).toFixed(1)})`); });
  const n1 = tx(g5, 960, 110, L('<span class="c">互联网</span>（信息流通）与 <span class="g">大数据</span>（数据的生产、存储与应用）', '<span class="c">The internet</span> (sharing information) and <span class="g">big data</span> (making, storing, using data)'), { size: 38, cls: 'h' });
  const n2 = tx(g5, 960, 180, L('本身不是人工智能，却是人工智能生态的重要组成部分', 'are not AI themselves, but key parts of the AI ecosystem'), { size: 34, cls: 'm' });
  rise([n1, n2], at('c4', 0.6), { stagger: 0.4 });
  const era = pill(g5, 960, 770, L('协同进步 · 迈入“智能时代”', 'Together: into the “intelligent era”'), K.yellow, K.dark, 38);
  pop(era, at('c4', 4.0), { s: 1.4, ease: 'back.out(3)' });
  sfx('feedback/achievement', at('c4', 4.0), 0.4);
}

// =====================================================================================
// 4 FEATURES OF MODERN AI
// =====================================================================================
{
  const sc = scene('s4', 'model');
  header(sc, 's4', 4, '现代人工智能的特征', 'Features of Modern AI');
  const g1 = grp(sc, 'elements', 'elements');
  const sun = art(g1, 960, 470, 220, 220, `<circle cx="110" cy="110" r="100" fill="${K.orange}"/><circle cx="110" cy="110" r="78" fill="${K.yellow}"/><text x="110" y="132" text-anchor="middle" font-size="64" font-weight="900" fill="${K.dark}" font-family="Nunito">AI</text>`);
  pop(sun, at('elements', 0.1));
  const EL = [['知识', 'Knowledge', K.coral, 'book'], ['数据', 'Data', K.green, 'database'], ['算法', 'Algorithms', K.cyan, 'binary-tree'], ['算力', 'Computing power', K.purple, 'cpu']];
  EL.forEach(([z, e, c, ic], i) => {
    const b = badge(g1, 960, 470, 66, c, ic); const l = tx(b, 66, 140, L(z, e), { size: 34, w: 300, cls: 'h' });
    onFrame(t => { const a = i * Math.PI / 2 - Math.PI / 4 + (t - at('elements')) * 0.35; b.style.translate = `${(Math.cos(a) * 470).toFixed(1)}px ${(Math.sin(a) * 250).toFixed(1)}px`; });
    pop(b, at('elements', 0.6 + i * 0.3)); sfx('ui/tap-finger', at('elements', 0.6 + i * 0.3), 0.3);
  });
  const it = tx(g1, 960, 110, L('四个要素 <span class="y">相互作用</span>', 'Four elements <span class="y">interacting</span>'), { size: 50, cls: 'h' });
  rise(it, at('elements', 0.3));
  // eras
  const g2 = grp(sc, 'eras', 'eras');
  const panels = [[540, '早期', 'Early days', '数据、算力匮乏', 'Little data, little computing', '基于知识的方法', 'Knowledge-based methods', K.coral, 'book', 0.35], [1380, '后来', 'Later', '数据、算力丰富', 'Lots of data and computing', '让机器自主学习', 'Machines learn on their own', K.cyan, 'robot', 1.0]];
  panels.forEach(([x, z, e, dz, de, mz, me, c, ic, lvl], i) => {
    const t = at('eras', 0.2 + i * 2.6);
    const cd = add(g2, `<div class="card" style="left:${x - 330}px;top:170px;width:660px;height:600px"></div>`);
    const tt = pill(g2, x, 140, L(z, e), c, K.dark, 34);
    const bars = [K.green, K.purple].map((bc, k) => add(g2, `<div class="abs" style="left:${x - 230 + k * 120}px;top:${520 - 260 * lvl}px;width:90px;height:${260 * lvl}px;border-radius:18px 18px 0 0;background:${bc}"></div>`));
    const bl = tx(g2, x - 125, 535, L('数据 · 算力', 'Data · Computing'), { size: 26, w: 300, cls: 'm' });
    const bd = badge(g2, x + 170, 400, 80, c, ic);
    const d1 = tx(g2, x, 600, L(dz, de), { size: 30, w: 600, cls: 'm' }), d2 = tx(g2, x, 650, L(mz, me), { size: 40, w: 620, cls: 'h', col: c });
    pop([cd, tt], t, { s: 0.9 }); tl.set(bars, { scaleY: 0, transformOrigin: '50% 100%' }, 0); to(bars, t + 0.4, { scaleY: 1, duration: 0.8, ease: 'back.out(1.5)', stagger: 0.15 });
    rise(bl, t + 0.5); pop(bd, t + 0.8); rise([d1, d2], t + 0.9);
  });
  const arw = tx(g2, 960, 430, '→', { size: 90, w: 200, cls: 'h y' }); pop(arw, at('eras', 2.5));
  // learn: the learning curve passes the human limit
  const g3 = grp(sc, 'learn', 'learn');
  const lt = tx(g3, 960, 110, L('特征一：<span class="y">自主学习</span>', 'Feature 1: <span class="y">autonomous learning</span>'), { size: 54, cls: 'h' });
  rise(lt, at('learn', 0.05));
  const W = 1300, H = 520, ox = 310, oy = 790;
  let dA = '', dB = ''; for (let x = 0; x <= W; x += 10) { dA += (x ? 'L' : 'M') + x + ',' + (H - 290 * (1 - Math.exp(-x / 280))).toFixed(1); dB += (x ? 'L' : 'M') + x + ',' + (H - 500 * Math.pow(x / W, 1.7)).toFixed(1); }
  const ch = art(g3, ox + W / 2, oy - H / 2, W, H, `<rect x="0" y="0" width="${W}" height="${H}" rx="26" fill="${K.navy}"/><line x1="0" y1="${H - 330}" x2="${W}" y2="${H - 330}" stroke="#fff" stroke-width="5" stroke-dasharray="16 14"/>
    <path class="pa" d="${dA}" stroke="${K.muted}" stroke-width="12" fill="none" stroke-linecap="round"/><path class="pb" d="${dB}" stroke="${K.yellow}" stroke-width="14" fill="none" stroke-linecap="round"/>
    <g class="rider"><g transform="translate(-40,-90) scale(.42)">${robot(K.yellow)}</g></g>`);
  pop(ch, at('learn', 0.3), { s: 0.95 });
  const pa = q(ch, '.pa'), pb = q(ch, '.pb'), rider = q(ch, '.rider');
  draw(pa, at('learn', 1.4), { dur: 1.6 }); draw(pb, at('learn', 3.2), { dur: 2.4, ease: 'power1.inOut' });
  const lenB = pb.getTotalLength();
  onFrame(t => { const p = ease.inout ? clamp((t - at('learn', 3.2)) / 2.4) : 0; const e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; const pt = pb.getPointAtLength(lenB * e); rider.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`); rider.setAttribute('opacity', p > 0 ? 1 : 0); });
  const ll = tx(g3, ox + 30, oy - H + 140, L('人类知识的极限', 'Limit of human knowledge'), { size: 32, w: 600, align: 'left' });
  const la = tx(g3, ox + W - 30, oy - 200, L('知识灌输', 'Experts feed in knowledge'), { size: 32, w: 600, align: 'right', cls: 'm' });
  const lb = pill(g3, ox + W - 280, oy - H + 30, L('机器学习：自主学习', 'Machine learning'), K.yellow, K.dark, 32);
  rise(ll, at('learn', 1.0)); rise(la, at('learn', 2.6)); pop(lb, at('learn', 5.2));
  sfx('magic/sparkle', at('learn', 5.2), 0.45);
  // data: a tower of books
  const g4 = grp(sc, 'data', 'data');
  const dt = tx(g4, 960, 110, L('特征二：<span class="y">大数据驱动</span>', 'Feature 2: <span class="y">big data</span>'), { size: 54, cls: 'h' });
  rise(dt, at('data', 0.05));
  const bk = []; const br = rng(9); const bc = [K.coral, K.cyan, K.yellow, K.green, K.purple, K.orange, K.pink];
  for (let i = 0; i < 14; i++) { const w = 180 + br() * 60; bk.push(add(g4, `<div class="abs" style="left:${520 - w / 2 + (br() - 0.5) * 30}px;top:${790 - (i + 1) * 40}px;width:${w}px;height:36px;border-radius:8px;background:${bc[i % 7]};box-shadow:inset -40px 0 0 rgba(8,9,30,.18)"></div>`)); }
  bk.forEach((b, i) => inn(b, at('data', 0.6 + i * 0.12), { y: -500, dur: 0.5, ease: 'bounce.out' }));
  const n = tx(g4, 1240, 300, '0', { size: 150, w: 900, cls: 'h y' });
  const n0 = tx(g4, 1240, 240, L('ChatGPT（2022年底）的训练文本，相当于', 'ChatGPT (late 2022): its training text equals about'), { size: 32, w: 900, cls: 'm' });
  const n2 = tx(g4, 1240, 480, L('本《红楼梦》', 'copies of <i>Dream of the Red Chamber</i>'), { size: 46, w: 900, cls: 'h' });
  const n3 = pill(g4, 1240, 580, L('数据来源：本教材', 'Figure as given in the textbook'), K.navy2, K.muted, 24);
  rise(n0, at('data', 0.5)); pop(n, at('data', 0.9), { s: 0.6 }); rise(n2, at('data', 1.4)); pop(n3, at('data', 3.6));
  onFrame(t => { n.textContent = Math.round(1750000 * ease.inout(prog(t, at('data', 1.0), 2.6))).toLocaleString('en-US'); });
  sfx('progress/loading-tick', at('data', 0.9), 0.35); sfx('feedback/achievement', at('data', 3.7), 0.35);
  // model vs program
  const g5 = grp(sc, 'model', 'model');
  const mt = tx(g5, 960, 110, L('特征三：<span class="y">模型与程序分离</span>', 'Feature 3: <span class="y">model and program are separate</span>'), { size: 54, cls: 'h' });
  rise(mt, at('model', 0.05));
  const scroll = art(g5, 480, 470, 380, 420, `<rect x="40" y="30" width="300" height="360" rx="26" fill="${K.lav}"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="80" y="${80 + i * 46}" width="${150 + (i * 37) % 70}" height="18" rx="9" fill="${K.muted}"/>`).join('')}<circle cx="300" cy="330" r="48" fill="${K.coral}"/><path d="M280 310 l40 40 M320 310 l-40 40" stroke="#fff" stroke-width="12" stroke-linecap="round"/>`);
  pop(scroll, at('model', 0.5));
  const sl = tx(g5, 480, 700, L('程序：不必为每一步编写指令', 'Program: no need to code every step'), { size: 34, w: 700 });
  rise(sl, at('model', 0.9));
  const Ls = [4, 6, 6, 3], NX = [60, 230, 400, 570]; let nn = '', ee = '', id = 0;
  const pts = Ls.map((n, li) => Array.from({ length: n }, (_, i) => [NX[li], 230 + (i - (n - 1) / 2) * 66]));
  for (let li = 0; li < 3; li++) pts[li].forEach(a => pts[li + 1].forEach(b => { ee += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${K.navy2}" stroke-width="3"/>`; }));
  pts.forEach((ly, li) => ly.forEach(p => { nn += `<circle class="nd" data-l="${li}" cx="${p[0]}" cy="${p[1]}" r="24" fill="${K.navy2}" stroke="${K.cyan}" stroke-width="5"/>`; }));
  const nw = art(g5, 1340, 470, 640, 470, `<rect x="-20" y="-10" width="680" height="490" rx="30" fill="${K.navy}"/>${ee}${nn}`);
  pop(nw, at('model', 1.8), { s: 0.8 });
  const nds = qa(nw, '.nd'); const ph2 = nds.map((_, i) => (i * 0.37) % 1);
  onFrame(t => { const p = t - at('model', 2.6); nds.forEach((c, i) => { const li = +c.dataset.l; const a = p > 0 ? 0.5 + 0.5 * Math.sin((p - li * 0.35) * 3 + ph2[i] * 6) : 0; c.setAttribute('fill', a > 0.6 ? K.cyan : K.navy2); }); });
  const nl = tx(g5, 1340, 730, L('模型（神经网络）：<span class="c">存储知识，自主决策</span>', 'Model (neural network): <span class="c">stores knowledge, decides</span>'), { size: 34, w: 900 });
  rise(nl, at('model', 2.8));
  sfx('magic/ai-process', at('model', 2.6), 0.35);
}

// =====================================================================================
// 5 APPLICATIONS AND IMPACT
// =====================================================================================
{
  const sc = scene('s5', 'risks');
  header(sc, 's5', 5, '人工智能的应用与影响', 'Applications and Impact');
  const g1 = grp(sc, 'apps1', 'apps1');
  const t1 = tx(g1, 960, 140, L('传统人工智能领域', 'Everyday AI'), { size: 56, cls: 'h' }); rise(t1, at('apps1', 0.05));
  [['face-id', '刷脸支付', 'Face payment', K.teal], ['microphone', '语音助手', 'Voice assistants', K.cyan], ['thumb-up', '推荐系统', 'Recommendations', K.purple], ['steering-wheel', '自动驾驶', 'Self-driving', K.yellow], ['robot', '送餐机器人', 'Delivery robots', K.coral]].forEach(([ic, z, e, c], i) => {
    const b = badge(g1, 280 + i * 340, 440, 100, c, ic); const l = tx(g1, 280 + i * 340, 580, L(z, e), { size: 36, w: 340, cls: 'h' });
    pop(b, at('apps1', 0.3 + i * 0.25)); rise(l, at('apps1', 0.45 + i * 0.25)); bob(b, 8, 2, i);
  });
  sfx('ui/tap-finger', at('apps1', 0.3), 0.4);
  const g2 = grp(sc, 'apps2', 'apps2');
  const t2 = tx(g2, 960, 110, L('学科交叉融合', 'AI across disciplines'), { size: 56, cls: 'h' }); rise(t2, at('apps2', 0.05));
  const hub = art(g2, 960, 540, 240, 240, planet(120, 120, 100, K.yellow) + `<text x="120" y="142" text-anchor="middle" font-size="62" font-weight="900" fill="${K.dark}" font-family="Nunito">AI</text>`);
  pop(hub, at('apps2', 0.2));
  [['stethoscope', '医疗健康', 'Medicine', K.coral], ['telescope', '天文学', 'Astronomy', K.purple], ['chart-line', '金融分析', 'Finance', K.green], ['traffic-lights', '城市交通', 'City traffic', K.orange], ['school', '教育教学', 'Education', K.cyan]].forEach(([ic, z, e, c], i) => {
    const b = badge(g2, 960, 540, 62, c, ic); const l = tx(b, 62, 132, L(z, e), { size: 30, w: 260, cls: 'h' });
    onFrame(t => { const a = -Math.PI / 2 + i * Math.PI * 2 / 5 + (t - at('apps2')) * 0.25; b.style.translate = `${(Math.cos(a) * 520).toFixed(1)}px ${(Math.sin(a) * 210 - 20).toFixed(1)}px`; });
    pop(b, at('apps2', 0.6 + i * 0.25));
  });
  // AlphaFold
  const g3 = grp(sc, 'alphafold', 'alphafold');
  const af = tx(g3, 480, 140, 'AlphaFold', { size: 70, w: 700, cls: 'h' }); const af2 = tx(g3, 480, 240, L('氨基酸序列 → 蛋白质三维结构', 'Amino acid sequence → 3D protein structure'), { size: L(32, 28), w: 760, cls: 'm' });
  rise([af, af2], at('alphafold', 0.05));
  const N = 22, beadCols = [K.coral, K.yellow, K.teal, K.cyan, K.purple, K.green, K.orange];
  const chain = art(g3, 480, 480, 800, 360, `<path class="ch" d="" stroke="${K.lav}" stroke-width="8" fill="none" stroke-linecap="round"/>${Array.from({ length: N }, (_, i) => `<circle class="bd" r="17" fill="${beadCols[(i * 3) % 7]}"/>`).join('')}`);
  pop(chain, at('alphafold', 0.3));
  const bds = qa(chain, '.bd'), chp = q(chain, '.ch');
  const fold = i => { const a = i / N * Math.PI * 4; const r = 50 + 100 * Math.sin(i / N * Math.PI); return [400 + Math.cos(a) * r * 1.3, 180 + Math.sin(a) * r * 0.9]; };
  onFrame(t => { const p = ease.inout(prog(t, at('alphafold', 1.2), 2.4)); let d = ''; bds.forEach((b, i) => { const sx = 40 + i * (720 / (N - 1)), sy = 180 + Math.sin(i * 0.9 + t * 3) * 10 * (1 - p); const [fx, fy] = fold(i); const x = lerp(sx, fx, p), y = lerp(sy, fy, p); b.setAttribute('cx', x.toFixed(1)); b.setAttribute('cy', y.toFixed(1)); d += (i ? 'L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1); }); chp.setAttribute('d', d); });
  const im = photo(g3, 'alphafold.jpg', 960, 170, 840, 452, 1.5);
  pop(im, at('alphafold', 1.6), { s: 0.8 });
  cap(g3, 960, 650, 840, L('图1.1.4　氨基酸串折叠成蛋白质的三维结构　© Johan Jarnestad / 瑞典皇家科学院', 'Fig. 1.1.4  A string of amino acids folds into a 3D protein.  © Johan Jarnestad / The Royal Swedish Academy of Sciences'));
  const medal = art(g3, 260, 760, 120, 150, `<path d="M40 0 L60 50 L80 0Z" fill="${K.coral}"/><path d="M30 0 L50 60 L40 66Z M90 0 L70 60 L80 66Z" fill="${K.cyan}"/><circle cx="60" cy="100" r="44" fill="${K.gold}"/><circle cx="60" cy="100" r="32" fill="${K.yellow}"/><path d="M60 80 l6 13 l14 2 l-10 10 l2 14 l-12 -7 l-12 7 l2 -14 l-10 -10 l14 -2z" fill="${K.gold}"/>`);
  const nb = tx(g3, 330, 690, L('2024年诺贝尔化学奖', '2024 Nobel Prize in Chemistry'), { size: L(42, 36), w: 700, align: 'left', cls: 'h y' });
  const nb2 = tx(g3, 330, 750, L('授予戴密斯·哈萨比斯与约翰·江珀，<br>表彰其蛋白质结构预测', 'Shared by Demis Hassabis and John Jumper<br>for protein structure prediction'), { size: 26, w: 620, align: 'left', cls: 'm' });
  pop(medal, at('alphafold', 3.8)); rise([nb, nb2], at('alphafold', 4.0));
  sfx('feedback/achievement', at('alphafold', 3.9), 0.4);
  // risks
  const g4 = grp(sc, 'risks', 'risks');
  const rt = tx(g4, 960, 140, L('也要重视潜在风险', 'Mind the risks'), { size: 56, cls: 'h r' }); rise(rt, at('risks', 0.05));
  [['lock-open', '隐私泄露', 'Privacy leaks'], ['mask', '信息伪造', 'Fake information'], ['briefcase', '冲击传统岗位', 'Impact on jobs']].forEach(([ic, z, e], i) => {
    const x = 500 + i * 460;
    const tri = art(g4, x, 450, 260, 230, `<path d="M130 16 L250 216 H10Z" fill="${K.coral}" stroke="${K.coral}" stroke-width="22" stroke-linejoin="round"/>`);
    const b = add(g4, `<div class="abs" style="left:${x - 50}px;top:440px;width:100px;height:100px;color:#fff">${icon(ic)}</div>`); const s = b.firstElementChild; s.setAttribute('width', 100); s.setAttribute('height', 100); s.setAttribute('stroke-width', 2.2);
    const l = tx(g4, x, 610, L(z, e), { size: 44, w: 440, cls: 'h' });
    pop([tri, b], at('risks', 0.5 + i * 0.4), { stagger: 0.05 }); rise(l, at('risks', 0.7 + i * 0.4));
    onFrame(t => { tri.style.rotate = `${(Math.sin(t * 2 + i) * 2).toFixed(2)}deg`; });
  });
  sfx('feedback/error-tone', at('risks', 0.5), 0.3);
}

// =====================================================================================
// 6 HOW TO LEARN AI: a staircase
// =====================================================================================
{
  const sc = scene('s6', 'tips');
  header(sc, 's6', 6, '如何学习人工智能', 'How to Learn AI');
  const tips = [['打好基础', 'Build foundations', '数学功底与相关学科', 'Math and related subjects'], ['关注核心概念', 'Grasp core ideas', '机器学习、人工神经网络', 'Machine learning, neural networks'], ['动手实践', 'Practice hands-on', '小项目、小实验', 'Small projects and experiments'], ['关注前沿', 'Follow new advances', '养成主动了解的习惯', 'Make it a habit'], ['讨论与交流', 'Discuss and share', '小组协作，激发思路', 'Team up, spark ideas']];
  const SX = 170, SW = 320, SH0 = 80, DH = 80;
  tips.forEach(([z, e, dz, de], i) => {
    const t = at('tips', 0.2 + i * 0.95), x = SX + i * SW, h = SH0 + i * DH;
    const st = add(sc, `<div class="abs" style="left:${x}px;top:${860 - h}px;width:${SW - 14}px;height:${h}px;border-radius:22px 22px 0 0;background:${COLS[i]};box-shadow:inset -30px 0 0 rgba(8,9,30,.15)"></div>`);
    tl.set(st, { scaleY: 0, transformOrigin: '50% 100%' }, 0); to(st, t, { scaleY: 1, duration: 0.6, ease: 'back.out(1.6)' });
    const lb = tx(sc, x + (SW - 14) / 2, 860 - h + 8, `${i + 1}`, { size: 54, w: 200, cls: 'h', col: K.dark });
    const nm = tx(sc, x + (SW - 14) / 2, 860 - h - 230, L(z, e), { size: L(38, 30), w: 316, cls: 'h' });
    const ds = tx(sc, x + (SW - 14) / 2, 860 - h - (L(172, 180)), L(dz, de), { size: 24, w: 290, cls: 'm' });
    rise(lb, t + 0.3); rise([nm, ds], t + 0.4);
    sfx('ui/tap-finger', t + 0.1, 0.3);
  });
  const climber = art(sc, 0, 0, 120, 120, person(K.lav), '0 0 200 200');
  onFrame(t => { const p = (t - at('tips', 0.6)) / 0.95; const k = clamp(Math.floor(p), 0, 4), f = clamp(p - Math.floor(p)); const kk = p < 0 ? 0 : k; const x0 = SX + kk * SW + (SW - 14) / 2, y0 = 860 - (SH0 + kk * DH); const x1 = SX + (kk + 1) * SW + (SW - 14) / 2, y1 = 860 - (SH0 + (kk + 1) * DH); const move = kk < 4 && p > 0 ? ease.inout(clamp((f - 0.6) / 0.4)) : 0; const x = lerp(x0, x1, move), y = lerp(y0, y1, move) - Math.sin(move * Math.PI) * 50; climber.style.left = (x - 60).toFixed(1) + 'px'; climber.style.top = (y - 118).toFixed(1) + 'px'; });
  pop(climber, at('tips', 0.5));
}

// =====================================================================================
// 7 SUMMARY
// =====================================================================================
{
  const sc = scene('s7', 'end');
  header(sc, 's7', 7, '总结', 'Summary');
  const g1 = grp(sc, 'sum', 'sum');
  const cd = add(g1, `<div class="card" style="left:210px;top:260px;width:1500px;height:320px"></div>`);
  const d = tx(g1, 960, L(340, 320), L('人工智能是一门运用<span class="c">计算机</span><br><span class="y">模拟人类智能行为</span>的科学', 'AI is the science of using <span class="c">computers</span><br>to <span class="y">simulate human intelligent behavior</span>'), { size: L(72, 64), cls: 'h', lh: 1.3 });
  pop(cd, at('sum', 0.05), { s: 0.9 }); rise(d, at('sum', 0.3));
  const g2 = grp(sc, 'unique', 'unique');
  [['target-arrow', '独特的研究目标', 'A unique goal', '实现类似人的智能机器', 'Build human-like intelligent machines', K.coral], ['device-desktop', '独特的实现工具', 'A unique tool', '计算机', 'The computer', K.cyan], ['books', '独特的方法论', 'A unique method', '融合知识与数据，通过学习获取技能', 'Combine knowledge and data; learn skills from them', K.green]].forEach(([ic, z, e, dz, de, c], i) => {
    const x = 400 + i * 560, t = at('unique', 0.3 + i * 0.8);
    const b = badge(g2, x, 380, 110, c, ic); const n = tx(g2, x, 530, L(z, e), { size: 44, w: 520, cls: 'h', col: c }); const dd = tx(g2, x, 600, L(dz, de), { size: 32, w: 530 });
    pop(b, t); rise([n, dd], t + 0.2); bob(b, 8, 2, i); sfx('ui/tap-finger', t, 0.35);
  });
  const g3 = grp(sc, 'end', 'end');
  const earth = art(g3, 960, 1000, 1100, 600, `<circle cx="550" cy="560" r="480" fill="${K.cyan}"/>${crescent(550, 560, 480)}<path d="M240 300 q80 -60 160 -10 q40 60 -40 90 q-80 10 -120 -80z M640 210 q90 -30 150 30 q20 70 -70 60 q-60 -20 -80 -90z M520 380 q60 -20 90 30 q-10 50 -70 40z" fill="${K.green}"/>`);
  inn(earth, at('end', 0), { y: 300, dur: 1.4, ease: 'power3.out' });
  const e1 = tx(g3, 960, 220, L('现代社会的<span class="y">“基础工具”</span>之一', 'One of the <span class="y">basic tools</span> of modern society'), { size: 72, cls: 'h' });
  const e2 = pill(g3, 960, 400, L('下一节　人类智能的起源', 'Next lesson: The Origins of Human Intelligence'), K.lav, K.dark, 32);
  pop(e1, at('end', 0.6), { s: 0.7 }); pop(e2, at('end', 2.2));
  sfx('impact/logo-reveal', at('end', 0.6), 0.5);
}
