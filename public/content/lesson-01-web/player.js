// Web player for a lesson page. The page itself is a seekable timeline (window.__seek(t));
// this script fits the 1920x1080 stage to the window, plays the lesson's soundtrack and drives
// the timeline from the audio clock. Soundtracks live in <version>/audio/<lang>.mp3.
(function () {
  const S = document.currentScript;
  const AUDIO_DIR = S.dataset.audio;                 // path to the audio folder, relative to this page
  const LANGS = (S.dataset.langs || 'zh,en').split(',');
  const HOME = S.dataset.home || '';
  const q = new URLSearchParams(location.search);
  const lang = q.get('lang') || 'zh';

  const css = document.createElement('style');
  css.textContent = `
html,body{width:100%!important;height:100%!important;background:#000!important}
#stage{position:absolute!important;left:50%;top:50%;transform-origin:50% 50%}
#wp-bar{position:fixed;left:0;right:0;bottom:0;display:flex;align-items:center;gap:14px;padding:10px 16px 12px;
  background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.85));color:#eee;font:14px/1.2 system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;
  transition:opacity .3s;z-index:10;user-select:none}
#wp-bar.idle{opacity:0}
#wp-bar button,#wp-bar a{background:rgba(255,255,255,.12);color:#fff;border:0;border-radius:6px;padding:6px 12px;font:inherit;cursor:pointer;text-decoration:none;white-space:nowrap}
#wp-bar button:hover,#wp-bar a:hover{background:rgba(255,255,255,.25)}
#wp-bar a.on{background:#fff;color:#000}
#wp-seek{flex:1;min-width:60px;accent-color:#fff}
#wp-time{font-variant-numeric:tabular-nums;white-space:nowrap}
#wp-big{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:9;background:rgba(0,0,0,.35)}
#wp-big span{width:96px;height:96px;border-radius:50%;background:rgba(255,255,255,.9);display:flex;align-items:center;justify-content:center}
#wp-big span.wait{opacity:.35}
#wp-big span::after{content:"";margin-left:8px;border-left:30px solid #000;border-top:18px solid transparent;border-bottom:18px solid transparent}
@media (max-width:560px){#wp-bar{gap:8px;padding:8px}#wp-bar button,#wp-bar a{padding:5px 8px}}`;
  document.head.appendChild(css);

  // The soundtrack is fetched whole and played from memory, so seeking works on any host
  // (some static servers ignore range requests). Falls back to streaming if fetch is unavailable.
  const audio = new Audio();
  const SRC = `${AUDIO_DIR}/${lang}.mp3`;
  const audioReady = fetch(SRC).then(r => { if (!r.ok) throw 0; return r.blob(); })
    .then(b => { audio.src = URL.createObjectURL(b); }, () => { audio.src = SRC; });

  function fit() {
    const st = document.getElementById('stage');
    const s = Math.min(innerWidth / 1920, innerHeight / 1080);
    st.style.transform = `translate(-50%,-50%) scale(${s})`;
  }
  const fmt = t => { t = Math.max(0, t | 0); return (t / 60 | 0) + ':' + String(t % 60).padStart(2, '0'); };

  function start() {
    fit(); addEventListener('resize', fit);
    const total = () => (isFinite(audio.duration) ? audio.duration : (window.TOTAL || 300));
    const bar = document.createElement('div'); bar.id = 'wp-bar';
    const langLinks = LANGS.map(l => `<a href="?lang=${l}" class="${l === lang ? 'on' : ''}">${l === 'zh' ? '中文' : 'English'}</a>`).join('');
    bar.innerHTML = `<button id="wp-play">▶</button><span id="wp-time">0:00 / 0:00</span>
      <input id="wp-seek" type="range" min="0" max="1000" value="0" step="1">${langLinks}
      <button id="wp-fs" title="Full screen">⛶</button>${HOME ? `<a href="${HOME}" title="All versions">☰</a>` : ''}`;
    document.body.appendChild(bar);
    const big = document.createElement('div'); big.id = 'wp-big'; big.innerHTML = '<span class="wait"></span>';
    document.body.appendChild(big);
    audioReady.then(() => big.firstChild.classList.remove('wait'));
    const btn = bar.querySelector('#wp-play'), seek = bar.querySelector('#wp-seek'), time = bar.querySelector('#wp-time');
    let dragging = false;

    const toggle = () => (audio.paused ? audio.play() : audio.pause());
    btn.onclick = toggle; big.onclick = () => audioReady.then(() => { big.remove(); audio.play(); });
    document.getElementById('stage').addEventListener('click', toggle);
    audio.onplay = () => { btn.textContent = '❚❚'; big.remove(); };
    audio.onpause = () => { btn.textContent = '▶'; };
    audio.onended = () => { btn.textContent = '↺'; };
    seek.oninput = () => { dragging = true; audio.currentTime = seek.value / 1000 * total(); window.__seek(audio.currentTime); };
    seek.onchange = () => { dragging = false; };
    bar.querySelector('#wp-fs').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
    addEventListener('keydown', e => {
      if (e.code === 'Space') { e.preventDefault(); toggle(); }
      else if (e.code === 'ArrowRight') audio.currentTime = Math.min(total(), audio.currentTime + 5);
      else if (e.code === 'ArrowLeft') audio.currentTime = Math.max(0, audio.currentTime - 5);
      else if (e.key === 'f') bar.querySelector('#wp-fs').click();
    });
    let idleT; const wake = () => { bar.classList.remove('idle'); clearTimeout(idleT); idleT = setTimeout(() => { if (!audio.paused) bar.classList.add('idle'); }, 2500); };
    addEventListener('mousemove', wake); addEventListener('touchstart', wake); wake();

    // audio.currentTime ticks coarsely in some browsers, so interpolate between its updates.
    let last = -1, lastA = -1, clockAt = 0;
    (function loop() {
      const now = performance.now(), a = audio.currentTime;
      if (a !== lastA) { lastA = a; clockAt = now; }
      const t = (audio.paused || dragging) ? a : Math.min(a + (now - clockAt) / 1000 * audio.playbackRate, a + 0.5);
      if (t !== last) { window.__seek(t); last = t; }
      time.textContent = fmt(t) + ' / ' + fmt(total());
      if (!dragging) seek.value = Math.round(1000 * t / total());
      requestAnimationFrame(loop);
    })();
  }
  (function waitReady() { window.__ready ? start() : setTimeout(waitReady, 30); })();
})();
