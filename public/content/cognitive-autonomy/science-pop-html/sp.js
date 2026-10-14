// shared engine for the science-pop films: timeline-driven SVG frames
let TL; const SC = {};
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ez = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eo = x => { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
const P = (t, a, d = .6) => ez((t - a) / d);
const lerp = (a, b, u) => a + (b - a) * u;
const cue = (id, k = 0) => { const s = SC[id]; return k === 'end' ? s.end : (s.chunks[k] ? s.chunks[k].start : s.start); };
const cend = (id, k) => SC[id].chunks[k].end;
const win = (t, id, fi = .4, fo = .4) => { const s = SC[id]; return Math.min(P(t, s.start - fi * .5, fi), 1 - P(t, s.end - fo * .5, fo)); };
const between = (t, a, b) => t >= a && t < b;
let _seed = 1; const srand = s => { _seed = s; }; const rnd = () => { _seed = (_seed * 16807) % 2147483647; return (_seed - 1) / 2147483646; };
const gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += rnd(); return (u - 3) / 1.0; };
const T = (x, y, s, size, fill, o = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${o}>${s}</text>`;
const op = (v, inner) => v <= 0.001 ? '' : `<g opacity="${clamp(v).toFixed(3)}">${inner}</g>`;
function subtitle(t, style) {
  for (const s of TL.scenes) for (let i = 0; i < s.chunks.length; i++) {
    const c = s.chunks[i], nx = s.chunks[i + 1] ? s.chunks[i + 1].start : c.end + .35;
    if (t >= c.start - .05 && t < Math.min(nx, c.end + .35)) return style(c.text.replace(/[：；，]$/, ''), Math.min(P(t, c.start - .05, .15), 1 - P(t, Math.min(nx, c.end + .35) - .12, .12)));
  }
  return '';
}
async function boot(film, subStyle, extra = '') {
  TL = window.TL_INLINE || await fetch('timeline.json').then(r => r.json());
  for (const s of TL.scenes) SC[s.id] = s;
  const svg = document.getElementById('s');
  window.TOTAL = TL.total;
  window.renderFrame = t => { svg.innerHTML = film(t) + subtitle(t, subStyle); };
  const all = TL.scenes.map(s => s.chunks.map(c => c.text).join('')).join('') + extra + 'AIGE 为每一个人，培养认知自治能力 携手共建 thuaige.org 清华大学计算机系 · 清华大学出版社 · 清华附中 · 清华附小';
  const hid = document.createElement('div'); hid.style.cssText = 'position:absolute;left:0;top:0;width:4px;height:4px;overflow:hidden;opacity:0;font-family:"Noto Sans SC"';
  hid.innerHTML = [500, 700, 900].map(w => `<span style="font-weight:${w}">${all}</span>`).join(''); document.body.appendChild(hid);
  await new Promise(r => setTimeout(r, 200)); await document.fonts.ready; await document.fonts.load('500 40px "Noto Sans SC"', '认知'); await document.fonts.load('900 40px "Noto Sans SC"', '认知'); await document.fonts.load('700 40px "Noto Sans SC"', '认知');
  renderFrame(0); window.__ready = true;
}

// preview player: click or press space to play / pause, with the soundtrack
window.addEventListener('load', () => {
  const au = document.getElementById('au'); if (!au) return;
  const hint = document.getElementById('hint'); let raf = 0;
  const tick = () => { renderFrame(Math.min(au.currentTime, TL.total - 1e-3)); raf = requestAnimationFrame(tick); };
  const toggle = () => { if (au.paused) { au.play(); hint.style.opacity = 0; tick(); } else { au.pause(); cancelAnimationFrame(raf); hint.style.opacity = 1; } };
  document.addEventListener('click', toggle); document.addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); toggle(); } });
  au.addEventListener('ended', () => { cancelAnimationFrame(raf); hint.style.opacity = 1; });
});
