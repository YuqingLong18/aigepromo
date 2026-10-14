// Scene definitions. Every visual is keyed to beat start times from beats.js.

// =====================================================================
// INTRO: title, life, questions
// =====================================================================
{
  const sc = scene('title', 'questions');
  const title = add(sc, `<div class="fill" style="top:0;bottom:0"><div class="col" style="align-items:center;text-align:center">
      <div class="kicker">${L('第一章　人工智能概述', 'Chapter 1 · Introduction to AI')}</div>
      <div class="hline" style="width:520px;margin:34px 0 30px"></div>
      <div class="serif muted" style="font-size:44px;letter-spacing:.2em">${L('第一节', 'LESSON 1')}</div>
      <div class="serif gold" style="font-size:${L(150, 124)}px;line-height:1.15;margin-top:18px">${L('什么是人工智能', 'What Is Artificial<br>Intelligence?')}</div>
    </div></div>`);
  const [k, line, l1, big] = title.firstElementChild.children;
  inn(k, at('title', 0.2), { y: 20 });
  tl.set(line, { scaleX: 0 }, 0); to(line, at('title', 0.3), { scaleX: 1, duration: 1.4 });
  inn(l1, at('title', 0.6), { y: 20 });
  inn(big, at('title', 0.9), { y: 30, s: 0.96, blur: 14, dur: 1.4 });
  sfx('impact/logo-reveal-v2', at('title', 0.85), 0.7);
  out(title, endOf('title', -0.4), { y: -30 });

  const items = [['face-id', '刷脸进站', 'Face-scan gates'], ['device-speaker', '智能音箱', 'Smart speakers'], ['robot', '送餐机器人', 'Delivery robots']];
  const life = add(sc, `<div class="fill"><div class="row" style="gap:70px">${items.map(([i, z, e]) =>
    `<div class="card col" style="width:400px;height:400px;align-items:center;justify-content:center;gap:40px">
       <div class="ring" style="width:170px;height:170px">${icon(i)}</div>
       <div class="serif gold" style="font-size:${L(50, 44)}px">${L(z, e)}</div></div>`).join('')}</div></div>`);
  inn([...life.firstElementChild.children], at('life', 0.15), { y: 60, stagger: 0.18, dur: 1.0 });
  sfx('container/card-snap', at('life', 0.25), 0.6);
  // scanning sweep on the first ring
  const ring0 = life.querySelector('.ring');
  const scan = add(ring0, '<div style="position:absolute;width:170px;height:3px;background:linear-gradient(90deg,transparent,#f4dea0,transparent)"></div>');
  ring0.style.position = 'relative'; ring0.style.overflow = 'hidden';
  onFrame(t => { const p = (t - at('life')) % 1.6 / 1.6; scan.style.top = (10 + 150 * Math.abs(Math.sin(p * Math.PI))).toFixed(1) + 'px'; scan.style.opacity = t > at('life', .5) ? .9 : 0; });
  out(life, endOf('life', -0.4), { y: -30 });

  const q = add(sc, `<div class="fill"><div class="col" style="align-items:center">
     <div style="font-family:var(--serif-en);font-size:300px;line-height:.9;color:transparent;-webkit-text-stroke:2.5px var(--gold);font-weight:600">?</div>
     <div class="serif gold" style="font-size:${L(96, 84)}px;margin-top:20px">${L('什么是人工智能？', 'What exactly is AI?')}</div></div></div>`);
  inn(q.firstElementChild.children[0], at('questions', 0.1), { y: 0, s: 0.6, dur: 1.2, ease: 'back.out(1.6)' });
  inn(q.firstElementChild.children[1], at('questions', 0.45), { y: 30 });
  sfx('ui/focus', at('questions', 0.15), 0.7);
}

// =====================================================================
// 1 THE DREAM OF INTELLIGENT MACHINES: s1, yanshi, luban, zhuge, yin
// =====================================================================
{
  const sc = scene('s1', 'yin');
  section(sc, 's1', '01', '智能机器的梦想', 'The Dream of Intelligent Machines');
  const nodes = [
    ['yanshi', 'man', '西周', 'Western Zhou', '偃师', 'Yan Shi', '能歌善舞的人偶', 'A singing, dancing figure'],
    ['luban', 'feather', '春秋', 'Spring & Autumn', '鲁班', 'Lu Ban', '飞三天的竹鸟', 'A bamboo bird that flew 3 days'],
    ['zhuge', 'horse', '三国', 'Three Kingdoms', '诸葛亮', 'Zhuge Liang', '运粮的“木牛流马”', 'The grain-carrying “wooden ox”'],
    ['yin', 'glass-full', '唐代', 'Tang dynasty', '殷文亮', 'Yin Wenliang', '会“劝酒”的机器人', 'A robot that urged guests to drink'],
  ];
  const wrap = add(sc, `<div class="abs" style="left:0;top:0;width:1920px;height:1080px"></div>`);
  const kick = add(wrap, `<div class="abs kicker" style="left:0;right:0;top:250px;text-align:center">${L('中国古代传说', 'Legends from ancient China')}</div>`);
  inn(kick, at('yanshi', 0.0), { y: 14 });
  const line = add(wrap, `<div class="abs hline" style="left:180px;width:1560px;top:520px"></div>`);
  tl.set(line, { scaleX: 0, transformOrigin: '0% 50%' }, 0);
  const X = [390, 770, 1150, 1530];
  nodes.forEach((n, i) => {
    const [id, ic, ez, ee, nz, ne, dz, de] = n;
    const g = add(wrap, `<div class="abs col" style="left:${X[i] - 170}px;width:340px;top:330px;align-items:center;text-align:center">
        <div class="kicker" style="font-size:24px;height:40px">${L(ez, ee)}</div>
        <div class="ring" style="margin-top:44px;background:#100d08">${icon(ic)}</div>
        <div class="serif gold" style="font-size:${L(54, 46)}px;margin-top:28px">${L(nz, ne)}</div>
        <div class="ink" style="font-size:${L(30, 27)}px;margin-top:12px;line-height:1.3">${L(dz, de)}</div></div>`);
    const t0 = at(id);
    to(line, t0 - 0.1, { scaleX: (i + 1) / 4, duration: 1.0 });
    inn(g, t0 + 0.1, { y: 40, dur: 1.0 });
    const ring = g.children[1];
    tl.set(ring, { boxShadow: '0 0 0px rgba(244,222,160,0)' }, 0);
    to(ring, t0 + 0.2, { boxShadow: '0 0 50px rgba(244,222,160,.45)', duration: 0.8 });
    if (i < 3) { to(ring, at(nodes[i + 1][0], 0), { boxShadow: '0 0 0px rgba(244,222,160,0)', duration: 0.6 }); to(g, at(nodes[i + 1][0], 0), { opacity: 0.45, duration: 0.6 }); }
  });
  sfx('ui/click-soft', at('yanshi', 0.15), 0.6);
  // "legend" stamp at the end
  const tag = add(wrap, `<div class="abs" style="left:0;right:0;top:770px;text-align:center"><span class="chip" style="font-size:26px">${L('以上均为传说', 'These are legends')}</span></div>`);
  inn(tag, at('yin', 1.2), { y: 10 });
}

// =====================================================================
// 1b Hephaestus, longing
// =====================================================================
{
  const sc = scene('hephaestus', 'longing');
  add(sc, `<div class="sec-small"><span class="n">01</span><span class="t serif gold">${L('智能机器的梦想', 'The Dream of Intelligent Machines')}</span></div>`);
  const g = add(sc, `<div class="fill"><div class="row" style="gap:80px">
     <div style="width:760px"><div class="frame" style="overflow:hidden"><img src="assets/hephaestus.jpg" style="filter:sepia(.55) saturate(1.2) brightness(1.05)"></div>
       <div class="figcap">${L('图1.1.1　古罗马浮雕：工匠之神赫菲斯托斯正在打造盾牌', 'Fig. 1.1.1  Ancient Roman relief: Hephaestus, god of craftsmen, forging a shield')}</div></div>
     <div class="col" style="width:640px;gap:22px">
       <div class="kicker">${L('古希腊神话', 'Greek mythology')}</div>
       <div class="serif gold" style="font-size:${L(92, 86)}px;line-height:1.1">${L('赫菲斯托斯', 'Hephaestus')}</div>
       <div class="muted" style="font-size:32px">${L('火与工匠之神', 'God of fire and craftsmen')}</div>
       <div class="hline" style="width:420px;margin:18px 0;background:linear-gradient(90deg,var(--gold),rgba(217,180,90,0))"></div>
       <div class="ink" style="font-size:${L(42, 38)}px;line-height:1.4">${L('拥有用<span class="hl">黄金</span>制成的<br>自动仆人', 'Had automatic servants<br>made of <span class="hl">gold</span>')}</div>
     </div></div></div>`);
  const [imgCol, txt] = g.firstElementChild.children;
  inn(imgCol, at('hephaestus', 0.1), { x: -50, y: 0, dur: 1.2 });
  inn([...txt.children], at('hephaestus', 0.4), { x: 30, y: 0, stagger: 0.12 });
  const img = imgCol.querySelector('img');
  tl.set(img, { scale: 1.0 }, 0); tl.to(img, { scale: 1.08, duration: BD.hephaestus + 1, ease: 'none' }, at('hephaestus'));
  out(g, endOf('hephaestus', -0.4), { y: -30 });

  const chain = add(sc, `<div class="fill"><div class="row" style="gap:46px;align-items:center">
     <div class="col" style="align-items:center;gap:16px"><div class="card serif" style="font-size:${L(64, 54)}px;padding:34px 56px"><span class="gold">${L('传说', 'Legends')}</span></div>
        <div class="muted" style="font-size:28px">${L('并无事实考证', 'Not historical fact')}</div></div>
     <div class="arrow">→</div>
     <div class="col" style="align-items:center;gap:16px"><div class="card serif" style="font-size:${L(64, 54)}px;padding:34px 56px"><span class="gold">${L('向往', 'Longing')}</span></div>
        <div class="muted" style="font-size:28px">${L('对智能机器的向往', 'For intelligent machines')}</div></div>
     <div class="arrow">→</div>
     <div class="col" style="align-items:center;gap:16px"><div class="card serif" style="font-size:${L(64, 54)}px;padding:34px 56px;border-color:var(--gold);box-shadow:0 0 60px rgba(244,222,160,.25)"><span class="gold">${L('探索的动力', 'Drive to explore')}</span></div>
        <div class="muted" style="font-size:28px">${L('推动科学家不断探索', 'Pushing scientists forward')}</div></div></div></div>`);
  const ch = [...chain.firstElementChild.children];
  ch.forEach((e, i) => inn(e, at('longing', 0.15 + i * 0.45), { y: e.classList.contains('arrow') ? 0 : 30, x: e.classList.contains('arrow') ? -20 : 0 }));
  sfx('magic/sparkle', at('longing', 0.15 + 4 * 0.45), 0.55);
}

// =====================================================================
// 1c Hero, al-Jazari, robot band
// =====================================================================
{
  const sc = scene('hero', 'band');
  add(sc, `<div class="sec-small"><span class="n">01</span><span class="t serif gold">${L('从传说到真实的自动机器', 'From Legend to Real Automata')}</span></div>`);
  // --- Hero ---
  const hero = add(sc, `<div class="fill"><div class="row" style="gap:90px">
     <div class="col" style="width:660px;gap:20px">
       <div class="serif gold" style="font-size:120px;line-height:1">${L('公元1世纪', '1st c. AD')}</div>
       <div class="serif ink" style="font-size:${L(52, 50)}px">${L('亚历山大里亚的希罗', 'Hero of Alexandria')}</div>
       <div class="muted" style="font-size:30px">${L('数学家、工程师', 'Mathematician and engineer')}</div>
       <div class="ink" style="font-size:34px;margin-top:10px">${L('著作《自动装置的制作》', 'Book: <i>On Automaton-Making</i>')}</div>
       <div class="row" style="gap:16px;margin-top:10px"><span class="chip">${L('杠杆', 'Levers')}</span><span class="chip">${L('滑轮', 'Pulleys')}</span><span class="chip">${L('全自动', 'Fully automatic')}</span></div>
     </div>
     <svg width="620" height="520" viewBox="0 0 620 520" fill="none" stroke="#d9b45a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
       <path d="M60 470 V150 Q310 30 560 150 V470" />
       <path d="M40 470 H580" />
       <path d="M90 170 Q140 300 110 470" stroke-opacity=".5"/><path d="M530 170 Q480 300 510 470" stroke-opacity=".5"/>
       <g id="hp1"><circle cx="0" cy="-100" r="16"/><path d="M0 -84 V-30 M-26 -66 H26 M0 -30 L-18 10 M0 -30 L18 10"/></g>
       <g id="hp2"><circle cx="0" cy="-100" r="16"/><path d="M0 -84 V-30 M-26 -66 H26 M0 -30 L-18 10 M0 -30 L18 10"/></g>
       <path id="hrope" d="M0 0" stroke-opacity=".7" stroke-width="2"/>
       <g id="hpul1" transform="translate(200 120)"><circle r="26"/><path d="M-26 0 H26 M0 -26 V26" stroke-width="2"/></g>
       <g id="hpul2" transform="translate(420 120)"><circle r="26"/><path d="M-26 0 H26 M0 -26 V26" stroke-width="2"/></g>
     </svg></div></div>`);
  const [htxt, hsvg] = hero.firstElementChild.children;
  inn([...htxt.children], at('hero', 0.1), { x: -30, y: 0, stagger: 0.1 });
  inn(hsvg, at('hero', 0.3), { y: 30, dur: 1.2 });
  const hp1 = hsvg.querySelector('#hp1'), hp2 = hsvg.querySelector('#hp2'), pul1 = hsvg.querySelector('#hpul1'), pul2 = hsvg.querySelector('#hpul2'), rope = hsvg.querySelector('#hrope');
  onFrame(t => {
    const u = Math.max(0, t - at('hero', 0.8));
    const s = Math.sin(u * 1.4);
    const x1 = 230 + 70 * s, x2 = 390 - 70 * s;
    hp1.setAttribute('transform', `translate(${x1.toFixed(1)} 430)`);
    hp2.setAttribute('transform', `translate(${x2.toFixed(1)} 430)`);
    pul1.setAttribute('transform', `translate(200 120) rotate(${(s * 160).toFixed(1)})`);
    pul2.setAttribute('transform', `translate(420 120) rotate(${(-s * 160).toFixed(1)})`);
    rope.setAttribute('d', `M${x1.toFixed(1)} 314 L200 146 M226 120 H394 M420 146 L${x2.toFixed(1)} 314`);
  });
  out(hero, endOf('hero', -0.4), { y: -30 });

  // --- al-Jazari ---
  const jz = add(sc, `<div class="fill"><div class="row" style="gap:110px;align-items:center">
     <div class="col" style="width:820px;gap:20px">
       <div class="kicker">${L('阿拉伯博学者', 'Arab polymath')}</div>
       <div class="serif gold" style="font-size:${L(100, 96)}px;line-height:1.05">${L('加扎利', 'Al-Jazari')}</div>
       <div class="muted" style="font-size:34px">1136 – 1206</div>
       <div class="ink" style="font-size:${L(36, 32)}px;line-height:1.4;margin-top:8px">${L('《精巧机械装置的知识之书》', '<i>The Book of Knowledge of<br>Ingenious Mechanical Devices</i>')}</div>
       <div class="row" style="margin-top:14px"><span class="chip" style="border-color:var(--gold)">${L('“现代工程之父”', '“Father of modern engineering”')}</span></div>
     </div>
     <div class="col" style="align-items:center">
       <div class="serif gold" id="jzc" style="font-family:var(--serif-en);font-size:260px;line-height:1">0</div>
       <div class="ink" style="font-size:${L(40, 36)}px">${L('种机械设备，步骤详尽', 'machines, step by step')}</div></div></div></div>`);
  const [jtxt, jnum] = jz.firstElementChild.children;
  const jparts = [...jtxt.children];
  inn(jparts.slice(0, 4), at('jazari', 0.1), { x: -30, y: 0, stagger: 0.1 });
  inn(jnum, at('jazari', 0.5), { y: 30 });
  inn(jparts[4], at('jazari', 3.4), { y: 16, s: 0.9, ease: 'back.out(2)' });
  const jzc = jnum.querySelector('#jzc');
  onFrame(t => { const v = Math.round(50 * ease.out(prog(t, at('jazari', 0.7), 1.6))); if (jzc.__v !== v) { jzc.textContent = v; jzc.__v = v; } });
  sfx('terminal/output-appear', at('jazari', 0.7), 0.45);
  sfx('ui/focus', at('jazari', 3.4), 0.6);
  out(jz, endOf('jazari', -0.4), { y: -30 });

  // --- robot band: image + animated mechanism ---
  const band = add(sc, `<div class="fill"><div class="row" style="gap:70px;align-items:center">
     <div style="width:760px"><div class="frame"><img src="assets/robot-band.jpg"></div>
       <div class="figcap">${L('图1.1.2　加扎利的机器人乐团：左侧四位是由水力驱动的音乐机器人', 'Fig. 1.1.2  Al-Jazari’s robot band. The four figures on the left are water-powered musicians.')}</div></div>
     <div class="col" style="gap:10px">
     <svg width="700" height="470" viewBox="0 0 700 470" fill="none" stroke="#d9b45a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
       <!-- tank 1 (tips around pivot) -->
       <g id="tank1"><rect x="-70" y="-90" width="140" height="110" rx="6"/><rect id="w1" x="-67" y="17" width="134" height="0" fill="rgba(120,170,220,.55)" stroke="none"/></g>
       <!-- tank 2 -->
       <rect x="260" y="200" width="170" height="120" rx="6"/>
       <rect id="w2" x="263" y="317" width="164" height="0" fill="rgba(120,170,220,.55)" stroke="none"/>
       <path id="pour" d="M0 0" stroke="rgba(140,190,235,.9)" stroke-width="8"/>
       <path id="jet" d="M0 0" stroke="rgba(140,190,235,.9)" stroke-width="6"/>
       <!-- paddle wheel -->
       <g id="wheel" transform="translate(560 390)"><circle r="56"/><circle r="8" fill="#d9b45a"/>
         <path d="M0 -56 V56 M-56 0 H56 M-40 -40 L40 40 M-40 40 L40 -40" stroke-width="2.5"/></g>
       <!-- drummer -->
       <g transform="translate(600 120)"><circle cx="0" cy="-40" r="20"/><path d="M0 -20 V50 M0 50 L-20 95 M0 50 L20 95"/>
         <g id="arm"><path d="M0 0 L50 20"/></g></g>
       <ellipse cx="660" cy="190" rx="34" ry="12"/><path d="M626 190 V215 Q660 232 694 215 V190"/>
       <path d="M560 334 C560 260 600 240 600 175" stroke-dasharray="6 8" stroke-opacity=".6" stroke-width="2"/>
     </svg>
     <div class="row" style="gap:18px;font-size:${L(28, 24)}px" id="bandsteps">
       <span class="chip" style="font-size:inherit">${L('① 水箱翻转', '① Tank tips')}</span>
       <span class="chip" style="font-size:inherit">${L('② 水流推动叶轮', '② Water turns wheel')}</span>
       <span class="chip" style="font-size:inherit">${L('③ 玩偶演奏', '③ Figures play')}</span></div></div></div></div>`);
  const [bimg, bdia] = band.firstElementChild.children;
  inn(bimg, at('band', 0.05), { x: -40, y: 0, dur: 1.1 });
  inn(bdia.children[0], at('band', 0.3), { y: 30 });
  const steps = [...bdia.querySelector('#bandsteps').children];
  const T1 = at('band', 0.6), TIP = at('band', 2.3), T3 = at('band', 3.2), T4 = at('band', 3.9);
  inn(steps[0], TIP - 0.1, { y: 10 }); inn(steps[1], T3, { y: 10 }); inn(steps[2], T4, { y: 10 });
  const tank1 = bdia.querySelector('#tank1'), w1 = bdia.querySelector('#w1'), w2 = bdia.querySelector('#w2'), pour = bdia.querySelector('#pour'),
    jet = bdia.querySelector('#jet'), wheel = bdia.querySelector('#wheel'), arm = bdia.querySelector('#arm');
  onFrame(t => {
    const fill = prog(t, T1, TIP - T1);
    const tip = ease.inout(prog(t, TIP, 0.7));
    const drain = prog(t, TIP + 0.4, 1.0);
    w1.setAttribute('height', (100 * fill * (1 - drain)).toFixed(1)); w1.setAttribute('y', (17 - 100 * fill * (1 - drain)).toFixed(1));
    tank1.setAttribute('transform', `translate(150 170) rotate(${(70 * tip).toFixed(1)})`);
    const pouring = t > TIP + 0.4 && t < TIP + 1.5;
    pour.setAttribute('d', pouring ? 'M222 175 Q262 180 300 300' : 'M0 0');
    const lvl = 90 * prog(t, TIP + 0.5, 1.0);
    w2.setAttribute('height', lvl.toFixed(1)); w2.setAttribute('y', (317 - lvl).toFixed(1));
    const jetOn = t > T3;
    jet.setAttribute('d', jetOn ? 'M430 305 Q480 312 515 350' : 'M0 0');
    const spin = Math.max(0, t - T3); wheel.setAttribute('transform', `translate(560 390) rotate(${(spin * 220 + 60 * spin * spin * 0).toFixed(1)})`);
    const hit = t > T4 ? Math.abs(Math.sin((t - T4) * 7)) : 0;
    arm.setAttribute('transform', `rotate(${(-30 + 40 * hit).toFixed(1)})`);
  });
  sfx('impact/drop-thud', TIP + 0.5, 0.5);
}

// =====================================================================
// 2 FROM AUTOMATION TO AI: s2, mech, limited, origin
// =====================================================================
{
  const sc = scene('s2', 'origin');
  section(sc, 's2', '02', '从自动化到人工智能', 'From Automation to AI');
  const m = add(sc, `<div class="fill"><div class="col" style="align-items:center;gap:56px">
     <div class="row" style="gap:120px">${[['steam', '蒸汽机', 'Steam engine'], ['engine', '内燃机', 'Combustion engine'], ['bolt', '电力', 'Electricity']].map(([i, z, e]) =>
      `<div class="col" style="align-items:center;gap:26px"><div class="ring" style="width:170px;height:170px">${icon(i)}</div><div class="serif gold" style="font-size:${L(46, 40)}px">${L(z, e)}</div></div>`).join('')}</div>
     <div class="row" style="gap:30px;align-items:center"><div class="ink" style="font-size:32px;width:${L(220, 330)}px;text-align:right">${L('自动化程度', 'Automation')}</div>
       <div style="width:820px;height:22px;border:1.5px solid var(--gold-dim);border-radius:12px;overflow:hidden"><div id="abar" style="height:100%;width:100%;background:linear-gradient(90deg,var(--gold-lo),var(--gold-hi));transform-origin:0 50%"></div></div>
       <div class="arrow" style="font-size:44px">↑</div></div></div></div>`);
  const [icons3, bar] = m.firstElementChild.children;
  inn([...icons3.children], at('mech', 0.2), { y: 40, stagger: 0.35 });
  inn(bar, at('mech', 0.4), { y: 20 });
  const abar = bar.querySelector('#abar');
  tl.set(abar, { scaleX: 0.05 }, 0); tl.to(abar, { scaleX: 0.92, duration: 3.2, ease: 'power2.out' }, at('mech', 0.6));
  out(m, endOf('mech', -0.4), { y: -30 });

  // radar: machine (single spike) vs human (rich)
  const rad = (vals, R) => vals.map((v, i) => { const a = -Math.PI / 2 + i * Math.PI / 4; return `${(R * v * Math.cos(a)).toFixed(1)},${(R * v * Math.sin(a)).toFixed(1)}`; }).join(' ');
  const grid = R => [0.33, 0.66, 1].map(k => `<polygon points="${rad(Array(8).fill(k), R)}" stroke="rgba(217,180,90,.22)" stroke-width="1.5" fill="none"/>`).join('') +
    Array(8).fill(0).map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 4; return `<line x1="0" y1="0" x2="${(R * Math.cos(a)).toFixed(1)}" y2="${(R * Math.sin(a)).toFixed(1)}" stroke="rgba(217,180,90,.18)" stroke-width="1.5"/>`; }).join('');
  const lim = add(sc, `<div class="fill"><div class="row" style="gap:160px">
     <div class="col" style="align-items:center;gap:20px"><svg width="400" height="400" viewBox="-200 -200 400 400">${grid(170)}
        <polygon id="rm" points="${rad([0.92, .08, .08, .08, .08, .08, .08, .08], 170)}" fill="rgba(217,180,90,.28)" stroke="#f4dea0" stroke-width="3"/></svg>
        <div class="serif gold" style="font-size:${L(50, 46)}px">${L('自动化机器', 'Automatic machines')}</div><div class="ink" style="font-size:34px">${L('单一、有限', 'Narrow and limited')}</div></div>
     <div class="col" style="align-items:center;gap:20px"><svg width="400" height="400" viewBox="-200 -200 400 400">${grid(170)}
        <polygon id="rh" points="${rad([.9, .85, .95, .8, .92, .88, .82, .94], 170)}" fill="rgba(217,180,90,.28)" stroke="#f4dea0" stroke-width="3"/></svg>
        <div class="serif gold" style="font-size:${L(50, 46)}px">${L('人类', 'Humans')}</div><div class="ink" style="font-size:34px">${L('丰富而高超', 'Rich and powerful')}</div></div></div></div>`);
  const sides = [...lim.firstElementChild.children];
  inn(sides[0], at('limited', 0.1), { y: 30 }); inn(sides[1], at('limited', 0.7), { y: 30 });
  ['#rm', '#rh'].forEach((s, i) => { const p = lim.querySelector(s); tl.set(p, { scale: 0, transformOrigin: '50% 50%' }, 0); tl.to(p, { scale: 1, duration: 1.4, ease: 'expo.out' }, at('limited', 0.3 + i * 0.6)); });
  out(lim, endOf('limited', -0.4), { y: -30 });

  const org = add(sc, `<div class="fill"><div class="col" style="align-items:center;gap:30px">
     <div class="ring" style="width:220px;height:220px;border-width:2.5px">${icon('bulb')}</div>
     <div class="kicker" style="margin-top:20px">${L('人工智能思想的源头', 'Where the idea of AI began')}</div>
     <div class="serif gold" style="font-size:${L(70, 64)}px;text-align:center;line-height:1.3">${L('如何让机器拥有<br>类似人的智能？', 'How can machines gain<br>human-like intelligence?')}</div></div></div>`);
  const oc = [...org.firstElementChild.children];
  oc[0].querySelector('svg').style.cssText = 'width:110px;height:110px';
  inn(oc[0], at('origin', 0.1), { y: 0, s: 0.7, ease: 'back.out(1.8)', dur: 1.1 });
  tl.set(oc[0], { boxShadow: '0 0 0 rgba(244,222,160,0)' }, 0);
  to(oc[0], at('origin', 0.5), { boxShadow: '0 0 90px rgba(244,222,160,.55)', duration: 1.2 });
  inn(oc.slice(1), at('origin', 0.5), { y: 24, stagger: 0.2 });
  sfx('magic/sparkle', at('origin', 0.4), 0.6);
}

// =====================================================================
// 2b intelligence: intel, animals
// =====================================================================
{
  const sc = scene('intel', 'animals');
  add(sc, `<div class="sec-small"><span class="n">02</span><span class="t serif gold">${L('什么是“智能”', 'What Is “Intelligence”?')}</span></div>`);
  const words = L(['推理', '理解', '计划', '解决问题', '抽象思维', '表达意念', '语言', '学习'],
    ['Reasoning', 'Understanding', 'Planning', 'Problem-solving', 'Abstract thinking', 'Expressing ideas', 'Language', 'Learning']);
  const cx = 960, cy = 515, R = 290;
  const ringWrap = add(sc, `<div class="abs" style="left:0;top:0;width:1920px;height:1080px"></div>`);
  const svg = add(ringWrap, `<svg class="abs" style="left:0;top:0" width="1920" height="1080">${words.map((_, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 4; return `<line x1="${cx + 120 * Math.cos(a)}" y1="${cy + 120 * Math.sin(a)}" x2="${cx + (R - 60) * Math.cos(a)}" y2="${cy + (R - 60) * Math.sin(a)}" stroke="rgba(217,180,90,.35)" stroke-width="1.5"/>`; }).join('')}</svg>`);
  const core = add(ringWrap, `<div class="abs ring serif gold" style="left:${cx - 110}px;top:${cy - 110}px;width:220px;height:220px;font-size:${L(64, 40)}px;border-width:2.5px">${L('智能', 'Intelligence')}</div>`);
  inn(core, at('intel', 0.1), { y: 0, s: 0.7, ease: 'back.out(1.7)' });
  inn(svg, at('intel', 0.6), { y: 0, dur: 1.2 });
  words.forEach((w, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 4;
    const e = add(ringWrap, `<div class="abs serif" style="left:${cx + R * Math.cos(a) - 200}px;top:${cy + R * Math.sin(a) - 30}px;width:400px;text-align:center;font-size:${L(46, 36)}px;color:var(--gold-hi)">${w}</div>`);
    inn(e, at('intel', 0.8 + i * 0.32), { y: 14, s: 0.9 });
  });
  sfx('ui/click-soft', at('intel', 0.8), 0.45);
  out(ringWrap, endOf('intel', -0.4), { y: -30 });

  const an = add(sc, `<div class="fill"><div class="row" style="gap:90px;align-items:stretch">
     <div class="card col" style="width:620px;padding:50px;gap:24px;align-items:center;text-align:center"><div class="ring">${icon('paw')}</div>
        <div class="serif gold" style="font-size:${L(54, 50)}px">${L('动物', 'Animals')}</div>
        <div class="ink" style="font-size:${L(32, 30)}px;line-height:1.5">${L('控制肢体、追踪猎物、逃离风险<br>甚至学习、组织、规划', 'Control movement, track prey,<br>escape danger, even learn and plan')}</div></div>
     <div class="card col" style="width:620px;padding:50px;gap:24px;align-items:center;text-align:center;border-color:var(--gold);box-shadow:0 0 70px rgba(244,222,160,.18)"><div class="ring">${icon('brain')}</div>
        <div class="serif gold" style="font-size:${L(54, 50)}px">${L('人类', 'Humans')}</div>
        <div class="ink" style="font-size:${L(32, 30)}px;line-height:1.5">${L('更加高级和全面<br>尤其擅长<span class="hl">抽象思维</span>', 'More advanced and complete,<br>especially in <span class="hl">abstract thinking</span>')}</div></div></div></div>`);
  const ac = [...an.firstElementChild.children];
  inn(ac[0], at('animals', 0.1), { y: 40 }); inn(ac[1], at('animals', 0.9), { y: 40 });
}

// =====================================================================
// 2c McCarthy, quote, compute
// =====================================================================
{
  const sc = scene('mccarthy', 'compute');
  add(sc, `<div class="sec-small"><span class="n">02</span><span class="t serif gold">${L('“人工智能”的提出', 'Naming “Artificial Intelligence”')}</span></div>`);
  const mc = add(sc, `<div class="fill"><div class="row" style="gap:90px;align-items:center">
     <div style="width:560px"><div class="frame"><img src="assets/mccarthy.jpg" style="filter:grayscale(1) sepia(.45) contrast(1.05)"></div>
       <div class="figcap">${L('图1.1.3　约翰·麦卡锡（1927–2011）', 'Fig. 1.1.3  John McCarthy (1927–2011)')}</div></div>
     <div style="width:860px;height:480px;position:relative">
       <div class="col abs" id="mcinfo" style="left:0;top:40px;gap:22px">
         <div class="kicker">${L('美国计算机学家', 'American computer scientist')}</div>
         <div class="serif gold" style="font-size:${L(96, 88)}px;line-height:1.05">${L('约翰·麦卡锡', 'John McCarthy')}</div>
         <div class="muted" style="font-size:36px">1927 – 2011</div>
         <div class="ink" style="font-size:${L(40, 36)}px;margin-top:14px">${L('“人工智能”一词的提出者', 'Coined the term<br>“artificial intelligence”')}</div></div>
       <div class="col abs" id="mcq" style="left:0;top:20px;gap:26px">
         <div style="font-family:var(--serif-en);font-size:160px;line-height:.6;color:var(--gold)">“</div>
         <div class="serif gold" style="font-size:${L(56, 52)}px;line-height:1.45">${L('人工智能是制造智能机器的<br>科学与工程，尤其是指<br>智能的计算机程序。', 'The science and engineering<br>of making intelligent machines,<br>especially intelligent<br>computer programs.')}</div>
         <div class="muted" style="font-size:30px">— ${L('约翰·麦卡锡', 'John McCarthy')}</div></div>
     </div></div></div>`);
  const [mimg, mright] = mc.firstElementChild.children;
  const info = mright.querySelector('#mcinfo'), quote = mright.querySelector('#mcq');
  inn(mimg, at('mccarthy', 0.05), { x: -40, y: 0, dur: 1.1 });
  inn([...info.children], at('mccarthy', 0.3), { x: 30, y: 0, stagger: 0.12 });
  out(info, at('quote', 0), { y: -20, dur: 0.4 });
  inn([...quote.children], at('quote', 0.35), { y: 24, stagger: 0.25, dur: 1.1 });
  sfx('ui/focus', at('quote', 0.4), 0.6);
  out(mc, endOf('quote', -0.4), { y: -30 });

  const cp = add(sc, `<div class="fill"><div class="col" style="align-items:center;gap:60px">
     <div class="row" style="gap:46px;align-items:center">
       <div class="col" style="align-items:center;gap:20px"><div class="ring" style="width:180px;height:180px">${icon('brain')}</div><div class="serif gold" style="font-size:${L(44, 40)}px">${L('人类的思维过程', 'Human thinking')}</div></div>
       <div class="serif" style="font-size:90px;color:var(--gold)">=</div>
       <div class="col" style="align-items:center;gap:20px"><div class="ring" style="width:180px;height:180px">${icon('binary')}</div><div class="serif gold" style="font-size:${L(44, 40)}px">${L('计算过程', 'Computation')}</div></div>
       <div class="arrow" style="font-size:70px;margin:0 10px">→</div>
       <div class="col" style="align-items:center;gap:20px"><div class="ring" style="width:180px;height:180px;border-color:var(--gold-hi);box-shadow:0 0 60px rgba(244,222,160,.3)">${icon('cpu')}</div><div class="serif gold" style="font-size:${L(44, 40)}px">${L('机器复现', 'A machine can reproduce it')}</div></div></div>
     <div id="bits" style="font-family:monospace;font-size:30px;color:rgba(217,180,90,.55);letter-spacing:.3em;height:40px"></div></div></div>`);
  const cps = [...cp.firstElementChild.children[0].children];
  cps.forEach((e, i) => inn(e, at('compute', 0.1 + i * 0.4), { y: 30 }));
  const bits = cp.querySelector('#bits');
  onFrame(t => { if (t < at('compute')) return; const n = Math.floor((t - at('compute')) * 8); let s = '', r = n * 9301 + 49297; for (let i = 0; i < 32; i++) { r = (r * 9301 + 49297) % 233280; s += r / 233280 > .5 ? '1' : '0'; } bits.textContent = s; });
  inn(bits, at('compute', 1.2), { y: 10 });
  sfx('magic/ai-process', at('compute', 1.6), 0.45);
}

// =====================================================================
// DEFINITION: def, keys, quiz1, quiz2
// =====================================================================
{
  const sc = scene('def', 'quiz2');
  add(sc, `<div class="sec-small"><span class="n">02</span><span class="t serif gold">${L('人工智能的定义', 'Defining AI')}</span></div>`);
  const d = add(sc, `<div class="abs" style="left:160px;right:160px;top:330px;text-align:center"><div class="serif ink" style="font-size:${L(72, 64)}px;line-height:1.45">${L(
    '人工智能是探讨用<span class="k1">计算机</span><br>模拟人类<span class="k2">智能行为</span>的科学', 'AI is the science of using <span class="k1">computers</span><br>to simulate human <span class="k2">intelligent behavior</span>')}</div></div>`);
  const k1 = d.querySelector('.k1'), k2 = d.querySelector('.k2');
  [k1, k2].forEach(k => { k.style.cssText = 'color:var(--gold-hi);background-image:linear-gradient(var(--gold),var(--gold));background-repeat:no-repeat;background-position:0 100%;background-size:0% 4px;padding-bottom:6px'; });
  inn(d, at('def', 0.1), { y: 30, blur: 10, dur: 1.2 });
  to(k1, at('def', 1.3), { backgroundSize: '100% 4px', duration: 0.8 });
  to(k2, at('def', 1.9), { backgroundSize: '100% 4px', duration: 0.8 });
  sfx('magic/sparkle', at('def', 1.3), 0.5);
  to(d, at('keys', 0), { y: -150, scale: 0.72, duration: 0.9 });
  out(d, endOf('keys', -0.4), { y: -180 });

  // Two keys (after fig. 1.1.4)
  const keys = add(sc, `<div class="abs row" style="left:0;right:0;top:470px;justify-content:center;gap:80px">
     <div class="card col" style="width:560px;height:330px;align-items:center;justify-content:center;gap:22px"><div class="ring">${icon('calculator')}</div>
        <div class="serif gold" style="font-size:${L(52, 46)}px">${L('计算机', 'Computers')}</div><div class="ink" style="font-size:30px">${L('实现手段：计算', 'The means: computation')}</div></div>
     <div class="card col" style="width:560px;height:330px;align-items:center;justify-content:center;gap:22px"><div class="ring">${icon('bulb')}</div>
        <div class="serif gold" style="font-size:${L(52, 46)}px">${L('智能行为', 'Intelligent behavior')}</div>
        <div class="row" style="gap:12px">${L(['感知', '记忆', '动作', '推理'], ['Perception', 'Memory', 'Action', 'Reasoning']).map(w => `<span class="chip" style="font-size:${L(26, 22)}px;padding:6px 16px">${w}</span>`).join('')}</div></div></div>`);
  inn([...keys.children], at('keys', 0.4), { y: 40, stagger: 0.5 });
  sfx('container/card-snap', at('keys', 0.45), 0.55);
  out(keys, endOf('keys', -0.4), { y: -30 });

  // quiz
  const quiz = add(sc, `<div class="fill"><div class="col" style="align-items:center;gap:40px">
     <div class="kicker" style="font-size:30px">${L('想一想：这算人工智能吗？', 'Quick check: is this AI?')}</div>
     <div class="row" style="gap:80px">
       <div class="card col q1" style="width:620px;height:420px;align-items:center;justify-content:center;gap:24px;position:relative">
          <div class="ring" style="width:160px;height:160px">${icon('masks-theater')}</div>
          <div class="serif gold" style="font-size:${L(46, 40)}px">${L('希罗的木偶剧院', 'Hero’s puppet theater')}</div>
          <div class="ink r" style="font-size:30px">${L('机械实现，没有计算', 'Mechanical, no computation')}</div>
          <div class="stamp abs" style="right:-16px;top:-26px;background:#0f0c08;transform:rotate(-12deg);border:4px solid #e2a35a;color:#e9b16a;font-size:${L(44, 32)}px;font-weight:700;padding:6px 22px;border-radius:10px">${L('不算', 'NOT AI')}</div></div>
       <div class="card col q2" style="width:620px;height:420px;align-items:center;justify-content:center;gap:24px;position:relative">
          <div class="row" style="gap:30px"><div class="ring" style="width:160px;height:160px">${icon('car')}</div><div class="ring" style="width:160px;height:160px">${icon('crane')}</div></div>
          <div class="serif gold" style="font-size:${L(46, 40)}px">${L('汽车行驶、吊车移动吊臂', 'A car driving, a crane lifting')}</div>
          <div class="ink r" style="font-size:30px">${L('简单功能，不算智能行为', 'Simple functions, not intelligent behavior')}</div>
          <div class="stamp abs" style="right:-16px;top:-26px;background:#0f0c08;transform:rotate(-12deg);border:4px solid #e2a35a;color:#e9b16a;font-size:${L(44, 32)}px;font-weight:700;padding:6px 22px;border-radius:10px">${L('不算', 'NOT AI')}</div></div></div></div></div>`);
  const qk = quiz.firstElementChild.children[0], q1 = quiz.querySelector('.q1'), q2 = quiz.querySelector('.q2');
  inn(qk, at('quiz1', 0.05), { y: 14 });
  sfx('feedback/notification-pop', at('quiz1', 0.1), 0.5);
  [[q1, 'quiz1'], [q2, 'quiz2']].forEach(([q, id]) => {
    const kids = [...q.children], stamp = q.querySelector('.stamp'), r = q.querySelector('.r');
    inn(q, at(id, 0.15), { y: 40 });
    tl.set(r, { opacity: 0 }, 0); to(r, at(id, 1.7), { opacity: 1, duration: 0.6 });
    tl.set(stamp, { opacity: 0, scale: 2.2, rotation: -12 }, 0);
    tl.to(stamp, { opacity: 1, scale: 1, duration: 0.35, ease: 'power3.in' }, at(id, 1.3));
    sfx('impact/brand-stamp', at(id, 1.62), 0.55);
  });
}

// =====================================================================
// behavior vs process: behavior, behavior2
// =====================================================================
{
  const sc = scene('behavior', 'behavior2');
  add(sc, `<div class="sec-small"><span class="n">02</span><span class="t serif gold">${L('模拟“行为”，而非“过程”', 'Simulate Behavior, Not Process')}</span></div>`);
  const g = add(sc, `<div class="fill"><div class="col" style="align-items:center;gap:50px">
   <div class="row" style="gap:40px;align-items:center">
     <div class="card col" style="width:300px;height:260px;align-items:center;justify-content:center;gap:16px"><div class="ring" style="width:110px;height:110px">${icon('eye')}</div><div class="serif gold" style="font-size:${L(40, 36)}px">${L('输入', 'Input')}</div></div>
     <div class="arrow">→</div>
     <div class="col bx" style="width:520px;height:320px;align-items:center;justify-content:center;gap:16px;border-radius:22px;background:#050403;border:1.5px dashed var(--gold-dim);position:relative">
        <div style="font-family:var(--serif-en);font-size:130px;line-height:1;color:rgba(217,180,90,.5)">?</div>
        <div class="serif gold" style="font-size:${L(42, 36)}px">${L('智能过程', 'The intelligent process')}</div>
        <div class="muted" style="font-size:28px">${L('极为复杂，至今未完全了解', 'Very complex, not fully understood')}</div></div>
     <div class="arrow">→</div>
     <div class="card col ob" style="width:380px;height:260px;align-items:center;justify-content:center;gap:16px"><div class="ring" style="width:110px;height:110px">${icon('sparkles')}</div><div class="serif gold" style="font-size:${L(40, 36)}px">${L('智能行为', 'Intelligent behavior')}</div><div class="muted" style="font-size:26px">${L('外在表现', 'Outward result')}</div></div>
   </div>
   <div class="row tags" style="gap:60px;height:80px">
     <span class="chip t1" style="border-color:var(--gold);font-size:${L(34, 30)}px;box-shadow:0 0 40px rgba(244,222,160,.2)">${L('主流：模拟智能行为', 'Mainstream: simulate the behavior')}</span>
     <span class="chip t2" style="font-size:${L(34, 30)}px">${L('理解智能过程 → 关键启发', 'Understanding the process → inspiration')}</span></div></div></div>`);
  const parts = [...g.firstElementChild.children[0].children];
  parts.forEach((p, i) => inn(p, at('behavior', 0.1 + i * 0.3), { y: 30 }));
  const ob = g.querySelector('.ob');
  tl.set(ob, { boxShadow: '0 0 0 rgba(244,222,160,0)' }, 0);
  to(ob, at('behavior', 2.0), { boxShadow: '0 0 70px rgba(244,222,160,.35)', borderColor: '#d9b45a', duration: 1 });
  inn(g.querySelector('.t1'), at('behavior2', 0.2), { y: 20 });
  inn(g.querySelector('.t2'), at('behavior2', 1.6), { y: 20 });
  sfx('ui/focus', at('behavior2', 0.25), 0.5);
}

// =====================================================================
// 3 EASILY CONFUSED CONCEPTS: s3, c1, c1b, c2, c3, c4
// =====================================================================
{
  const sc = scene('s3', 'c4');
  section(sc, 's3', '03', '区分易混淆的概念', 'Concepts Often Confused with AI');
  const tabs = [['c1', '智能机器', 'Intelligent machines'], ['c2', '自动化', 'Automation'], ['c3', '机器智能', 'Machine intelligence'], ['c4', '互联网与大数据', 'Internet & big data']];
  const tabWrap = add(sc, `<div class="abs col" style="left:96px;top:260px;width:430px;gap:20px">${tabs.map(([id, z, e]) =>
    `<div class="tab" style="position:relative;padding:22px 30px;border-radius:14px;border:1.5px solid var(--line);font-size:${L(36, 30)}px">
       <div class="fillbg abs" style="inset:0;border-radius:13px;background:linear-gradient(90deg,rgba(217,180,90,.3),rgba(217,180,90,.06))"></div>
       <div style="position:relative" class="serif">${L(z, e)}</div></div>`).join('')}</div>`);
  const tabK = add(sc, `<div class="abs kicker" style="left:100px;top:206px;font-size:22px">${L('它们与人工智能有何不同？', 'How do they differ from AI?')}</div>`);
  inn(tabK, at('c1', 0), { y: 10 });
  const tabEls = [...tabWrap.children];
  inn(tabEls, at('c1', 0), { x: -30, y: 0, stagger: 0.08 });
  const ranges = [['c1', 'c1b'], ['c2', 'c2'], ['c3', 'c3'], ['c4', 'c4']];
  tabEls.forEach((tb, i) => {
    const bg = tb.querySelector('.fillbg'); tl.set(bg, { opacity: 0 }, 0); tl.set(tb, { color: '#a39374' }, 0);
    to(bg, at(ranges[i][0], 0.1), { opacity: 1, duration: 0.5 }); to(tb, at(ranges[i][0], 0.1), { color: '#f4dea0', borderColor: '#d9b45a', duration: 0.5 });
    if (i < 3) { to(bg, endOf(ranges[i][1], -0.2), { opacity: 0, duration: 0.4 }); to(tb, endOf(ranges[i][1], -0.2), { color: '#a39374', borderColor: 'rgba(217,180,90,.28)', duration: 0.4 }); }
  });
  const panel = (html) => add(sc, `<div class="abs" style="left:600px;right:80px;top:210px;height:650px;display:flex;align-items:center;justify-content:center">${html}</div>`);

  // c1: once amazing, now ordinary
  const p1 = panel(`<div class="col" style="align-items:center;gap:46px">
     <div class="serif gold" style="font-size:${L(56, 48)}px">${L('“智能”没有绝对标准', 'No fixed standard for “intelligent”')}</div>
     <div class="row" style="gap:40px">${[['cooker', '电饭锅', 'Rice cooker'], ['calculator', '计算器', 'Calculator'], ['wind', '电吹风', 'Hair dryer'], ['propeller', '电风扇', 'Electric fan']].map(([i, z, e]) =>
      `<div class="col" style="align-items:center;gap:16px"><div class="ring" style="width:130px;height:130px">${icon(i)}</div><div class="ink" style="font-size:28px">${L(z, e)}</div></div>`).join('')}</div>
     <div class="row" style="gap:30px;align-items:center;font-size:${L(36, 32)}px"><span class="chip" style="font-size:inherit">${L('刚发明时：好神奇！', 'When new: amazing!')}</span><span class="arrow" style="font-size:44px">→</span><span class="chip muted" style="font-size:inherit;color:var(--muted)">${L('如今：习以为常', 'Today: ordinary')}</span></div></div>`);
  const p1c = [...p1.firstElementChild.children];
  inn(p1c[0], at('c1', 0.2), { y: 20 }); inn([...p1c[1].children], at('c1', 0.5), { y: 30, stagger: 0.15 }); inn(p1c[2], at('c1', 1.6), { y: 20 });
  out(p1, endOf('c1', -0.4), { y: -20 });

  // c1b: AI is one way among several
  const p2 = panel(`<div class="col" style="align-items:center;gap:30px">
     <svg width="900" height="430" viewBox="0 0 900 430" fill="none">
       <ellipse cx="450" cy="215" rx="430" ry="200" stroke="#d9b45a" stroke-width="2.5" fill="rgba(217,180,90,.04)"/>
       <text x="450" y="60" text-anchor="middle" fill="#f4dea0" font-size="${L(38, 34)}" font-family="${L('Noto Serif SC', 'Cormorant Garamond')}" font-weight="700">${L('智能机器', 'Intelligent machines')}</text>
       <circle cx="230" cy="235" r="105" stroke="rgba(217,180,90,.45)" stroke-width="2"/><text x="230" y="245" text-anchor="middle" fill="#d9c79e" font-size="${L(32, 31)}" font-family="${L('Noto Sans SC', 'Source Sans 3')}">${L('机械设计', 'Mechanical')}</text>
       <circle cx="450" cy="250" r="105" stroke="rgba(217,180,90,.45)" stroke-width="2"/><text x="450" y="260" text-anchor="middle" fill="#d9c79e" font-size="${L(32, 31)}" font-family="${L('Noto Sans SC', 'Source Sans 3')}">${L('电路控制', 'Circuits')}</text>
       <circle class="aic" cx="670" cy="235" r="115" stroke="#f4dea0" stroke-width="3" fill="rgba(217,180,90,.18)"/><text x="670" y="230" text-anchor="middle" fill="#f4dea0" font-size="${L(36, 32)}" font-weight="700" font-family="${L('Noto Serif SC', 'Cormorant Garamond')}">${L('人工智能', 'AI')}</text>
       <text x="670" y="272" text-anchor="middle" fill="#d9c79e" font-size="${L(26, 27)}" font-family="${L('Noto Sans SC', 'Source Sans 3')}">${L('（计算）', '(computation)')}</text></svg>
     <div class="row" style="gap:24px;align-items:center"><div class="serif gold" style="font-size:${L(42, 38)}px">${L('它有多少人工智能成分？', 'How much AI is inside?')}</div>
       <div style="width:320px;height:20px;border:1.5px solid var(--gold-dim);border-radius:10px;overflow:hidden"><div class="mt" style="height:100%;width:100%;background:linear-gradient(90deg,var(--gold-lo),var(--gold-hi));transform-origin:0 50%"></div></div></div></div>`);
  const p2c = [...p2.firstElementChild.children];
  inn(p2c[0], at('c1b', 0.1), { y: 20, s: 0.95 });
  const aic = p2.querySelector('.aic'); tl.set(aic, { opacity: 0.2 }, 0); to(aic, at('c1b', 1.2), { opacity: 1, duration: 0.8 });
  inn(p2c[1], at('c1b', 2.2), { y: 20 });
  const mt = p2.querySelector('.mt'); tl.set(mt, { scaleX: 0 }, 0);
  tl.to(mt, { keyframes: [{ scaleX: 0.7, duration: 1.0 }, { scaleX: 0.35, duration: 0.8 }, { scaleX: 0.55, duration: 0.8 }], ease: 'power2.inOut' }, at('c1b', 2.6));
  out(p2, endOf('c1b', -0.4), { y: -20 });

  // c2: Venn automation / AI
  const p3 = panel(`<svg width="1000" height="560" viewBox="0 0 1000 560" fill="none">
     <circle class="v1" cx="360" cy="280" r="250" stroke="#d9b45a" stroke-width="2.5" fill="rgba(217,180,90,.05)"/>
     <circle class="v2" cx="640" cy="280" r="250" stroke="#f4dea0" stroke-width="2.5" fill="rgba(217,180,90,.09)"/>
     <g class="vt1"><text x="250" y="230" text-anchor="middle" fill="#f4dea0" font-size="${L(46, 40)}" font-weight="700" font-family="${L('Noto Serif SC', 'Cormorant Garamond')}">${L('自动化', 'Automation')}</text>
       <text x="250" y="285" text-anchor="middle" fill="#d9c79e" font-size="${L(28, 28)}" font-family="${L('Noto Sans SC', 'Source Sans 3')}">${L('机械的外在动作', 'Physical actions')}</text>
       <text x="250" y="325" text-anchor="middle" fill="#a39374" font-size="${L(24, 25)}" font-family="${L('Noto Sans SC', 'Source Sans 3')}">${L('可靠机械设计实现', 'Can be purely mechanical')}</text></g>
     <g class="vt2"><text x="750" y="230" text-anchor="middle" fill="#f4dea0" font-size="${L(46, 40)}" font-weight="700" font-family="${L('Noto Serif SC', 'Cormorant Garamond')}">${L('人工智能', 'AI')}</text>
       <text x="750" y="285" text-anchor="middle" fill="#d9c79e" font-size="${L(28, 28)}" font-family="${L('Noto Sans SC', 'Source Sans 3')}">${L('模拟智能行为', 'Simulates intelligence')}</text>
       <text x="750" y="325" text-anchor="middle" fill="#a39374" font-size="${L(24, 25)}" font-family="${L('Noto Sans SC', 'Source Sans 3')}">${L('应用远不止机器人', 'Far beyond robots')}</text></g>
     <g class="vt3"><text x="500" y="250" text-anchor="middle" fill="#f4dea0" font-size="${L(28, 28)}" font-family="${L('Noto Sans SC', 'Source Sans 3')}">${L('智能机器人', 'Smart robots')}</text>
       <text x="500" y="300" text-anchor="middle" fill="#d9c79e" font-size="${L(24, 25)}" font-family="${L('Noto Sans SC', 'Source Sans 3')}">${L('规划抓取', 'Plan grasping')}</text>
       <text x="500" y="336" text-anchor="middle" fill="#d9c79e" font-size="${L(24, 25)}" font-family="${L('Noto Sans SC', 'Source Sans 3')}">${L('学习抓取', 'Learn grasping')}</text></g></svg>`);
  ['.v1', '.vt1'].forEach(s => inn(p3.querySelector(s), at('c2', 0.2), { y: 0, x: -40 }));
  ['.v2', '.vt2'].forEach(s => inn(p3.querySelector(s), at('c2', 0.8), { y: 0, x: 40 }));
  inn(p3.querySelector('.vt3'), at('c2', 2.0), { y: 10 });
  sfx('container/card-snap', at('c2', 0.85), 0.45);
  out(p3, endOf('c2', -0.4), { y: -20 });

  // c3: AI vs machine intelligence
  const p4 = panel(`<div class="row" style="gap:40px;align-items:center">
     <div class="card col" style="width:470px;padding:46px 40px;gap:20px;align-items:center;text-align:center;border-color:var(--gold)"><div class="ring">${icon('user')}</div>
       <div class="serif gold" style="font-size:${L(50, 44)}px">${L('人工智能', 'AI')}</div><div class="ink" style="font-size:${L(32, 28)}px;line-height:1.45">${L('更强调<br>模拟人类智能', 'Stresses simulating<br>human intelligence')}</div></div>
     <div class="serif" style="font-size:90px;color:var(--gold)">≈</div>
     <div class="card col" style="width:470px;padding:46px 40px;gap:20px;align-items:center;text-align:center"><div class="ring">${icon('robot-face')}</div>
       <div class="serif gold" style="font-size:${L(50, 44)}px">${L('机器智能', 'Machine intelligence')}</div><div class="ink" style="font-size:${L(32, 28)}px;line-height:1.45">${L('表现得有智能即可<br>不一定模仿人类', 'Just has to act intelligently,<br>human-like or not')}</div></div></div>`);
  inn([...p4.firstElementChild.children], at('c3', 0.15), { y: 30, stagger: 0.35 });
  out(p4, endOf('c3', -0.4), { y: -20 });

  // c4: ecosystem
  const p5 = panel(`<div class="col" style="align-items:center;gap:26px">
     <div class="row" style="gap:44px;align-items:center">
       <div class="card col" style="width:320px;padding:34px 24px;gap:16px;align-items:center;text-align:center"><div class="ring" style="width:110px;height:110px">${icon('world')}</div><div class="serif gold" style="font-size:${L(42, 38)}px">${L('互联网', 'Internet')}</div><div class="ink" style="font-size:26px">${L('信息流通', 'Sharing information')}</div></div>
       <div class="arrow" style="font-size:54px">⇄</div>
       <div class="ring serif gold" style="width:230px;height:230px;font-size:${L(46, 50)}px;border-width:3px;box-shadow:0 0 70px rgba(244,222,160,.25)">${L('人工智能', 'AI')}</div>
       <div class="arrow" style="font-size:54px">⇄</div>
       <div class="card col" style="width:360px;padding:34px 20px;gap:16px;align-items:center;text-align:center"><div class="ring" style="width:110px;height:110px">${icon('database')}</div><div class="serif gold" style="font-size:${L(42, 38)}px">${L('大数据', 'Big data')}</div><div class="ink" style="font-size:24px">${L('数据的生产、存储与应用', 'Producing, storing, using data')}</div></div></div>
     <div class="muted" style="font-size:28px">${L('本身不是人工智能，却是人工智能生态的重要组成部分', 'Not AI themselves, but key parts of the AI ecosystem')}</div>
     <div class="serif gold" style="font-size:${L(64, 58)}px;margin-top:6px">${L('协同进步 · 迈入“智能时代”', 'Together: into the “intelligent era”')}</div></div>`);
  const p5c = [...p5.firstElementChild.children];
  const p5r = [...p5c[0].children];
  inn(p5r[2], at('c4', 0.1), { y: 0, s: 0.8, ease: 'back.out(1.6)' });
  inn([p5r[0], p5r[4]], at('c4', 0.6), { y: 30, stagger: 0.2 }); inn([p5r[1], p5r[3]], at('c4', 1.0), { y: 0 });
  inn(p5c[1], at('c4', 1.6), { y: 14 }); inn(p5c[2], at('c4', 3.4), { y: 20, blur: 8 });
  sfx('magic/sparkle', at('c4', 3.4), 0.55);
}

// =====================================================================
// 4 FEATURES OF MODERN AI: s4, elements, eras, learn, data, model
// =====================================================================
{
  const sc = scene('s4', 'model');
  section(sc, 's4', '04', '现代人工智能的特征', 'Features of Modern AI');
  // four elements
  const E = L(['知识', '数据', '算法', '算力'], ['Knowledge', 'Data', 'Algorithms', 'Computing power']);
  const pos = [[960, 355], [1270, 550], [960, 745], [650, 550]];
  const el4 = add(sc, `<div class="abs" style="left:0;top:0;width:1920px;height:1080px"></div>`);
  const ln = add(el4, `<svg class="abs" style="left:0;top:0" width="1920" height="1080">${[[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3]].map(([a, b]) =>
    `<line x1="${pos[a][0]}" y1="${pos[a][1]}" x2="${pos[b][0]}" y2="${pos[b][1]}" stroke="rgba(217,180,90,.4)" stroke-width="2" stroke-dasharray="8 10"/>`).join('')}</svg>`);
  const lines = [...ln.querySelectorAll('line')];
  onFrame(t => { const o = (-(t * 40) % 18).toFixed(1); for (const l of lines) l.setAttribute('stroke-dashoffset', o); });
  const nodes4 = E.map((w, i) => add(el4, `<div class="abs ring serif gold" style="left:${pos[i][0] - L(95, 105)}px;top:${pos[i][1] - L(95, 105)}px;width:${L(190, 210)}px;height:${L(190, 210)}px;font-size:${L(50, 34)}px;background:#100d08;text-align:center;line-height:1.1">${w}</div>`));
  inn(nodes4, at('elements', 0.2), { y: 0, s: 0.7, stagger: 0.3, ease: 'back.out(1.7)' });
  inn(ln, at('elements', 1.2), { y: 0 });
  out(el4, endOf('elements', -0.4), { y: -20 });

  // eras
  const bars = (lv) => `<div class="col" style="gap:18px">${[[L('数据', 'Data'), lv], [L('算力', 'Computing'), lv]].map(([n, v]) =>
    `<div class="row" style="gap:20px;align-items:center"><div class="ink" style="font-size:30px;width:150px;text-align:right">${n}</div><div style="width:380px;height:20px;border:1.5px solid var(--gold-dim);border-radius:10px;overflow:hidden"><div class="eb" data-v="${v}" style="height:100%;width:100%;background:linear-gradient(90deg,var(--gold-lo),var(--gold-hi));transform-origin:0 50%"></div></div></div>`).join('')}</div>`;
  const er = add(sc, `<div class="fill"><div class="row" style="gap:60px;align-items:center">
     <div class="card col" style="width:640px;padding:46px;gap:30px;align-items:center"><div class="kicker">${L('早期', 'Early days')}</div>${bars(0.15)}
        <div class="serif gold" style="font-size:${L(46, 40)}px">${L('基于知识的方法', 'Knowledge-based methods')}</div></div>
     <div class="arrow" style="font-size:70px">→</div>
     <div class="card col" style="width:640px;padding:46px;gap:30px;align-items:center;border-color:var(--gold)"><div class="kicker">${L('后来', 'Later')}</div>${bars(0.9)}
        <div class="serif gold" style="font-size:${L(46, 40)}px">${L('让机器自主学习', 'Machines learn on their own')}</div></div></div></div>`);
  const erc = [...er.firstElementChild.children];
  inn(erc[0], at('eras', 0.1), { y: 30 }); inn(erc[1], at('eras', 1.6), { y: 0, x: -20 }); inn(erc[2], at('eras', 2.0), { y: 30 });
  er.querySelectorAll('.eb').forEach((b, i) => { tl.set(b, { scaleX: 0 }, 0); tl.to(b, { scaleX: +b.dataset.v, duration: 1.2, ease: 'expo.out' }, at('eras', i < 2 ? 0.5 : 2.4)); });
  out(er, endOf('eras', -0.4), { y: -20 });

  // three-feature chips
  const F = L(['① 自主学习', '② 大数据驱动', '③ 模型与程序分离'], ['① Autonomous learning', '② Driven by big data', '③ Model ≠ program']);
  const chips = add(sc, `<div class="abs row" style="left:0;right:0;top:215px;justify-content:center;gap:28px">${F.map(f => `<div class="chip fc" style="font-size:${L(32, 28)}px;position:relative">${f}</div>`).join('')}</div>`);
  const fcs = [...chips.children];
  inn(fcs, at('learn', 0), { y: -16, stagger: 0.12 });
  [['learn', 'learn'], ['data', 'data'], ['model', 'model']].forEach(([a, b], i) => {
    if (i > 0) to(fcs[i], at('learn', 1.0), { opacity: 0.45, duration: 0.5 });
    to(fcs[i], at(a, 0.2), { opacity: 1, duration: 0.5 });
    to(fcs[i], at(a, 0.2), { borderColor: '#f4dea0', backgroundColor: 'rgba(217,180,90,.2)', duration: 0.5 });
    if (i < 2) to(fcs[i], endOf(b, -0.2), { opacity: 0.45, borderColor: 'rgba(217,180,90,.35)', backgroundColor: 'rgba(217,180,90,0)', duration: 0.4 });
  });

  // learn: ceiling chart
  const lc = add(sc, `<div class="abs" style="left:0;right:0;top:300px;height:560px;display:flex;justify-content:center">
    <svg width="1300" height="540" viewBox="0 0 1300 540" fill="none" font-family="${L('Noto Sans SC', 'Source Sans 3')}">
      <path d="M120 480 H1220 M120 480 V40" stroke="rgba(217,180,90,.5)" stroke-width="2"/>
      <path class="ceil" d="M120 200 H1220" stroke="#e9b16a" stroke-width="2.5" stroke-dasharray="14 10"/>
      <text class="ceilt" x="140" y="185" text-anchor="start" fill="#e9b16a" font-size="${L(30, 27)}">${L('人类知识的极限', 'Limit of human knowledge')}</text>
      <path class="c1" d="M120 470 C 360 330, 620 240, 1150 222" stroke="#a39374" stroke-width="5"/>
      <text class="c1t" x="1150" y="262" text-anchor="end" fill="#c9b78f" font-size="${L(30, 27)}">${L('知识灌输', 'Experts feed in knowledge')}</text>
      <path class="c2" d="M120 470 C 420 440, 700 300, 1160 60" stroke="#f4dea0" stroke-width="6"/>
      <text class="c2t" x="1000" y="80" text-anchor="end" fill="#f4dea0" font-size="${L(36, 32)}" font-weight="700">${L('机器学习：自主学习', 'Machine learning')}</text>
      <text x="1220" y="520" text-anchor="end" fill="#a39374" font-size="24">${L('学习的数据与时间', 'More data and training')} →</text>
      <text x="100" y="40" text-anchor="end" fill="#a39374" font-size="24">${L('能力', 'Ability')}</text></svg></div>`);
  inn(lc, at('learn', 0.2), { y: 20 });
  const draw = (sel, t0, d) => { const p = lc.querySelector(sel); const len = p.getTotalLength ? 1400 : 1400; tl.set(p, { strokeDasharray: len, strokeDashoffset: len }, 0); tl.to(p, { strokeDashoffset: 0, duration: d, ease: 'power2.inOut' }, t0); };
  draw('.c1', at('learn', 0.6), 1.6); draw('.c2', at('learn', 3.0), 2.0);
  inn(lc.querySelector('.c1t'), at('learn', 2.0), { y: 0 }); inn(lc.querySelector('.ceilt'), at('learn', 1.2), { y: 0 });
  inn(lc.querySelector('.c2t'), at('learn', 4.6), { y: 0 });
  sfx('magic/transform', at('learn', 3.6), 0.45);
  out(lc, endOf('learn', -0.4), { y: -20 });

  // data: book counter
  const dc = add(sc, `<div class="abs" style="left:0;right:0;top:300px;height:560px;display:flex;align-items:center;justify-content:center"><div class="row" style="gap:90px;align-items:center">
     <div class="books" style="width:560px;height:400px;display:grid;grid-template-columns:repeat(14,1fr);gap:8px;align-content:end"></div>
     <div class="col" style="gap:14px">
       <div class="kicker">ChatGPT · ${L('2022年底', 'Late 2022')}</div>
       <div class="muted" style="font-size:32px">${L('训练所用的文本，相当于', 'Its training text equals about')}</div>
       <div class="serif gold num" style="font-family:var(--serif-en);font-size:150px;line-height:1">0</div>
       <div class="ink" style="font-size:${L(44, 38)}px">${L('本《红楼梦》', 'copies of <i>Dream of the Red Chamber</i>')}</div>
       <div class="muted" style="font-size:24px;margin-top:6px">${L('数据来源：本教材', 'Figure as given in the textbook')}</div></div></div></div>`);
  const books = dc.querySelector('.books');
  const BK = []; for (let i = 0; i < 112; i++) BK.push(add(books, `<div style="height:42px;border:1.5px solid rgba(217,180,90,.7);border-radius:3px;background:rgba(217,180,90,.12)"></div>`));
  inn(dc, at('data', 0.1), { y: 20 });
  const num = dc.querySelector('.num');
  onFrame(t => {
    const p = ease.out(prog(t, at('data', 0.5), 2.6));
    const v = Math.round(1750000 * p);
    const s = LANG === 'zh' ? (v >= 10000 ? (v / 10000).toFixed(p >= 1 ? 0 : 1) + '万' : v) : v.toLocaleString('en-US');
    if (num.__v !== s) { num.textContent = s; num.__v = s; }
    const n = Math.floor(112 * p); for (let i = 0; i < 112; i++) BK[111 - i].style.opacity = i < n ? 1 : 0.06;
  });
  sfx('terminal/output-appear', at('data', 0.5), 0.45);
  out(dc, endOf('data', -0.4), { y: -20 });

  // model: neural network
  const layers = [4, 6, 6, 3]; const LX = [170, 450, 730, 1010];
  const npos = layers.map((n, li) => Array.from({ length: n }, (_, j) => [LX[li], 270 + (j - (n - 1) / 2) * 78]));
  let edges = ''; const EL = [];
  for (let li = 0; li < 3; li++) for (const a of npos[li]) for (const b of npos[li + 1]) edges += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="rgba(217,180,90,.18)" stroke-width="1.5"/>`;
  const md = add(sc, `<div class="abs" style="left:0;right:0;top:300px;height:560px;display:flex;align-items:center;justify-content:center"><div class="row" style="gap:50px;align-items:center">
     <div class="card col" style="width:400px;padding:34px;gap:16px;align-items:center;text-align:center">
       <div class="ring" style="width:110px;height:110px;position:relative">${icon('code')}<div class="abs" style="width:150px;height:3px;background:#e9b16a;transform:rotate(-35deg)"></div></div>
       <div class="serif gold" style="font-size:${L(40, 36)}px">${L('程序', 'Program')}</div><div class="ink" style="font-size:${L(28, 25)}px;line-height:1.4">${L('不必为每一步<br>编写指令', 'No need to code<br>every step')}</div></div>
     <svg width="1180" height="540" viewBox="0 0 1180 540">${edges}<g class="pulses"></g>${npos.flat().map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="17" fill="#120f09" stroke="#d9b45a" stroke-width="2.5"/>`).join('')}
       <text x="590" y="530" text-anchor="middle" fill="#f4dea0" font-size="${L(34, 30)}" font-family="${L('Noto Serif SC', 'Cormorant Garamond')}" font-weight="700">${L('模型（神经网络）：存储知识，自主决策', 'Model (neural network): stores knowledge, makes decisions')}</text></svg></div></div>`);
  const [mcard, msvg] = md.firstElementChild.children;
  inn(msvg, at('model', 0.1), { y: 20 }); inn(mcard, at('model', 1.8), { x: -30, y: 0 });
  const pg = msvg.querySelector('.pulses'); const PU = [];
  { let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 26; k++) { const li = Math.floor(r() * 3); const a = npos[li][Math.floor(r() * layers[li])], b = npos[li + 1][Math.floor(r() * layers[li + 1])];
      PU.push({ a, b, ph: r(), el: add(pg, `<circle r="6" fill="#f4dea0"/>`.replace('<circle', '<circle')) }); } }
  // svg elements need namespace: rebuild pulses via innerHTML
  pg.innerHTML = PU.map(() => '<circle r="6" fill="#f4dea0"></circle>').join(''); [...pg.children].forEach((c, i) => PU[i].el = c);
  onFrame(t => { const on = t > at('model', 0.8); for (const p of PU) { const u = ((t * 0.6 + p.ph) % 1); p.el.setAttribute('cx', (p.a[0] + (p.b[0] - p.a[0]) * u).toFixed(1)); p.el.setAttribute('cy', (p.a[1] + (p.b[1] - p.a[1]) * u).toFixed(1)); p.el.setAttribute('opacity', on ? (Math.sin(u * Math.PI)).toFixed(2) : 0); } });
  sfx('magic/ai-process', at('model', 0.8), 0.4);
}

// =====================================================================
// 5 APPLICATIONS AND IMPACT: s5, apps1, apps2, alphafold, risks
// =====================================================================
{
  const sc = scene('s5', 'risks');
  section(sc, 's5', '05', '人工智能的应用与影响', 'Applications and Impact');
  const tiles = (list, kick) => `<div class="col" style="align-items:center;gap:44px"><div class="kicker">${kick}</div><div class="row" style="gap:36px">${list.map(([i, z, e]) =>
    `<div class="card col" style="width:270px;height:290px;align-items:center;justify-content:center;gap:28px"><div class="ring">${icon(i)}</div><div class="serif gold" style="font-size:${L(38, 32)}px;text-align:center;line-height:1.2">${L(z, e)}</div></div>`).join('')}</div></div>`;
  const a1 = add(sc, `<div class="fill">${tiles([['face-id', '刷脸支付', 'Face payment'], ['microphone', '语音助手', 'Voice assistants'], ['thumb-up', '推荐系统', 'Recommendations'], ['steering-wheel', '自动驾驶', 'Self-driving'], ['robot', '送餐机器人', 'Delivery robots']], L('传统人工智能领域', 'Everyday AI'))}</div>`);
  inn(a1.querySelector('.kicker'), at('apps1', 0), { y: 10 });
  inn([...a1.querySelector('.row').children], at('apps1', 0.15), { y: 50, stagger: 0.14 });
  sfx('container/card-snap', at('apps1', 0.2), 0.5);
  out(a1, endOf('apps1', -0.4), { y: -30 });
  const a2 = add(sc, `<div class="fill">${tiles([['stethoscope', '医疗健康', 'Medicine'], ['telescope', '天文学', 'Astronomy'], ['chart-line', '金融分析', 'Finance'], ['traffic-lights', '城市交通', 'City traffic'], ['school', '教育教学', 'Education']], L('学科交叉融合', 'AI across disciplines'))}</div>`);
  inn(a2.querySelector('.kicker'), at('apps2', 0), { y: 10 });
  inn([...a2.querySelector('.row').children], at('apps2', 0.15), { y: 50, stagger: 0.14 });
  out(a2, endOf('apps2', -0.4), { y: -30 });

  const af = add(sc, `<div class="fill"><div class="row" style="gap:70px;align-items:center">
     <div style="width:860px"><div class="frame" style="background:#fff;padding:6px"><img src="assets/alphafold.jpg"></div>
       <div class="figcap">${L('图1.1.4　氨基酸串折叠成蛋白质的三维结构　© Johan Jarnestad / 瑞典皇家科学院', 'Fig. 1.1.4  A string of amino acids folds into a 3D protein.  © Johan Jarnestad / The Royal Swedish Academy of Sciences')}</div></div>
     <div class="col" style="width:620px;gap:22px">
       <div class="kicker">DeepMind</div>
       <div class="serif gold" style="font-size:96px;line-height:1;font-family:var(--serif-en)">AlphaFold</div>
       <div class="ink" style="font-size:${L(34, 30)}px;line-height:1.45">${L('氨基酸序列 → 蛋白质三维结构', 'Amino acid sequence →<br>3D protein structure')}</div>
       <div class="row nb" style="gap:24px;align-items:center;margin-top:16px">
         <div class="ring" style="width:120px;height:120px;border-width:2.5px;box-shadow:0 0 50px rgba(244,222,160,.3)">${icon('award')}</div>
         <div class="col" style="gap:8px"><div class="serif gold" style="font-size:${L(44, 40)}px">${L('2024年诺贝尔化学奖', '2024 Nobel Prize in Chemistry')}</div>
           <div class="muted" style="font-size:${L(24, 22)}px;line-height:1.4">${L('授予戴密斯·哈萨比斯与约翰·江珀，<br>表彰其蛋白质结构预测', 'Shared by Demis Hassabis and John Jumper<br>for protein structure prediction')}</div></div></div></div></div></div>`);
  const [afimg, aftxt] = af.firstElementChild.children;
  inn(afimg, at('alphafold', 0.05), { x: -40, y: 0, dur: 1.1 });
  inn([...aftxt.children].slice(0, 3), at('alphafold', 0.3), { x: 30, y: 0, stagger: 0.12 });
  inn(aftxt.querySelector('.nb'), at('alphafold', 2.6), { y: 20, s: 0.95 });
  sfx('magic/sparkle', at('alphafold', 2.6), 0.55);
  out(af, endOf('alphafold', -0.4), { y: -30 });

  const rk = add(sc, `<div class="fill"><div class="col" style="align-items:center;gap:46px"><div class="kicker" style="color:#e9b16a">${L('也要重视潜在风险', 'Mind the risks')}</div>
     <div class="row" style="gap:50px">${[['lock-open', '隐私泄露', 'Privacy leaks'], ['mask', '信息伪造', 'Fake information'], ['briefcase', '冲击传统岗位', 'Impact on jobs']].map(([i, z, e]) =>
      `<div class="card col" style="width:400px;height:330px;align-items:center;justify-content:center;gap:30px;border-color:rgba(233,177,106,.6)"><div class="ring" style="border-color:#e9b16a;color:#e9b16a">${icon(i)}</div><div class="serif" style="font-size:${L(46, 40)}px;color:#f0c58a">${L(z, e)}</div></div>`).join('')}</div></div></div>`);
  inn(rk.querySelector('.kicker'), at('risks', 0.0), { y: 10 });
  inn([...rk.querySelector('.row').children], at('risks', 0.3), { y: 40, stagger: 0.3 });
  sfx('feedback/error-tone', at('risks', 0.3), 0.4);
}

// =====================================================================
// 6 HOW TO LEARN AI: s6, tips
// =====================================================================
{
  const sc = scene('s6', 'tips');
  section(sc, 's6', '06', '如何学习人工智能', 'How to Learn AI');
  const T = [['math-function', '打好基础', 'Build foundations', '数学功底与相关学科', 'Math and related subjects'],
    ['atom-2', '关注核心概念', 'Grasp core ideas', '机器学习、人工神经网络', 'Machine learning, neural networks'],
    ['tools', '动手实践', 'Practice hands-on', '小项目、小实验', 'Small projects and experiments'],
    ['radar-2', '关注前沿', 'Follow new advances', '养成主动了解的习惯', 'Make it a habit'],
    ['users', '讨论与交流', 'Discuss and share', '小组协作，激发思路', 'Team up, spark ideas']];
  const g = add(sc, `<div class="abs row" style="left:0;right:0;top:250px;justify-content:center;gap:28px">${T.map(([i, z, e, sz, se], k) =>
    `<div class="card col" style="width:318px;height:540px;align-items:center;padding:44px 24px;gap:26px;text-align:center">
       <div style="font-family:var(--serif-en);font-size:46px;color:var(--gold-dim);line-height:1">0${k + 1}</div>
       <div class="ring" style="width:130px;height:130px">${icon(i)}</div>
       <div class="serif gold" style="font-size:${L(42, 36)}px;line-height:1.2">${L(z, e)}</div>
       <div class="ink" style="font-size:${L(28, 25)}px;line-height:1.4">${L(sz, se)}</div></div>`).join('')}</div>`);
  inn([...g.children], at('tips', 0.15), { y: 50, stagger: 0.5 });
  sfx('container/stack-collapse', at('tips', 0.2), 0.4);
}

// =====================================================================
// 7 SUMMARY: s7, sum, unique, end
// =====================================================================
{
  const sc = scene('s7', 'end');
  section(sc, 's7', '07', '总结', 'Summary');
  const d = add(sc, `<div class="abs" style="left:140px;right:140px;top:330px;text-align:center"><div class="serif gold" style="font-size:${L(76, 66)}px;line-height:1.45">${L('人工智能是一门运用计算机<br>模拟人类智能行为的科学', 'AI is the science of using computers<br>to simulate human intelligent behavior')}</div></div>`);
  inn(d, at('sum', 0.15), { y: 30, blur: 10, dur: 1.2 });
  to(d, at('unique', 0), { y: -150, scale: 0.66, duration: 0.9 });
  out(d, endOf('unique', -0.4), { y: -180 });
  const U = [['target-arrow', '独特的研究目标', 'Unique goal', '实现类似人的<br>智能机器', 'Build human-like<br>intelligent machines'],
    ['device-desktop', '独特的实现工具', 'Unique tool', '计算机', 'The computer'],
    ['books', '独特的方法论', 'Unique method', '融合知识与数据，<br>通过学习获取技能', 'Combine knowledge and data;<br>learn skills from them']];
  const u = add(sc, `<div class="abs row" style="left:0;right:0;top:450px;justify-content:center;gap:50px">${U.map(([i, z, e, sz, se]) =>
    `<div class="card col" style="width:470px;height:370px;align-items:center;justify-content:center;gap:24px;text-align:center"><div class="ring" style="width:120px;height:120px">${icon(i)}</div>
       <div class="serif gold" style="font-size:${L(44, 40)}px">${L(z, e)}</div><div class="ink" style="font-size:${L(30, 28)}px;line-height:1.45">${L(sz, se)}</div></div>`).join('')}</div>`);
  inn([...u.children], at('unique', 0.5), { y: 40, stagger: 0.4 });
  out(u, endOf('unique', -0.4), { y: -30 });
  const e = add(sc, `<div class="fill" style="top:0;bottom:120px"><div class="col" style="align-items:center;gap:30px;text-align:center">
     <div class="serif gold" style="font-size:${L(96, 86)}px;line-height:1.2">${L('现代社会的“基础工具”', 'A basic tool of modern society')}</div>
     <div class="hline" style="width:600px;margin:20px 0"></div>
     <div class="muted" style="font-size:32px;letter-spacing:.1em">${L('下一节　人类智能的起源', 'Next lesson: The Origins of Human Intelligence')}</div></div></div>`);
  const ec = [...e.firstElementChild.children];
  inn(ec[0], at('end', 0.15), { y: 30, blur: 12, dur: 1.3 });
  tl.set(ec[1], { scaleX: 0 }, 0); to(ec[1], at('end', 0.8), { scaleX: 1, duration: 1.4 });
  inn(ec[2], at('end', 1.4), { y: 14 });
  sfx('impact/logo-reveal', at('end', 0.2), 0.6);
}
