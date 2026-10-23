"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { Slider } from "@/components/ui/slider";
import { CourseDemoTab } from "@/components/course-demo-tab";

const tabs = ["课程展示", "课程视频", "推广视频", "认知自治", "配音挑选", "视频时长"] as const;
const lessonCandidates = [
  { id: "black-gold", label: "方案 1", style: "黑金原版", detail: "黑色背景、金色文字，只有音效", url: "/content/lesson-01-web/1-original-black-gold/index.html?lang=zh" },
  { id: "minimal-math", label: "方案 2", style: "极简数学", detail: "近黑画布、白色衬线字、自绘线条", url: "/content/lesson-01-web/2-minimal-math/math/index.html?lang=zh" },
  { id: "flat-vector", label: "方案 3", style: "扁平矢量", detail: "深空渐变、明亮的扁平图形", url: "/content/lesson-01-web/3-flat-vector/flat/index.html?lang=zh" },
  { id: "paper-collage", label: "方案 4", style: "纸张拼贴", detail: "纸张纹理、胶带照片、定格动画质感", url: "/content/lesson-01-web/4-paper-collage/paper/index.html?lang=zh" },
  { id: "voiced-minimal", label: "方案 5", style: "极简数学 · 配音版", detail: "极简数学风格，加入旁白和背景音乐", url: "/content/lesson-01-web/5-voiced-minimal-math/math/index.html?lang=zh" },
] as const;
const autonomyCandidates = [
  { id: "dots", label: "A1", group: "认知自治三部", style: "句号，由你落下", detail: "点阵视觉方案", url: "/content/cognitive-autonomy/cognitive-autonomy-html/1-dots-zh.html" },
  { id: "blocks", label: "A2", group: "认知自治三部", style: "积木", detail: "积木视觉修订版", url: "/content/cognitive-autonomy/cognitive-autonomy-html/2-blocks-zh-v2.html" },
  { id: "lines", label: "A3", group: "认知自治三部", style: "顺着线，问下去", detail: "线条视觉方案", url: "/content/cognitive-autonomy/cognitive-autonomy-html/3-lines-zh.html" },
  { id: "model-mirror", label: "B1", group: "科普三部", style: "一个模型，照见你的思考", detail: "数学可视化风格", url: "/content/cognitive-autonomy/science-pop-html/A-model-mirror.html" },
  { id: "wrong-answer", label: "B2", group: "科普三部", style: "你为什么会相信那个错的答案", detail: "问题驱动的科普风格", url: "/content/cognitive-autonomy/science-pop-html/B-wrong-answer.html" },
  { id: "two-red-books", label: "B3", group: "科普三部", style: "两本红皮书", detail: "纪录片式解说风格", url: "/content/cognitive-autonomy/science-pop-html/C-two-red-books.html" },
] as const;
const promoCandidates = [
  { id: "keynote", label: "方案 A", style: "Keynote 粒子", detail: "白色背景、粒子与大字排版", url: "/content/promo-vid/A-keynote/index.html?play" },
  { id: "dot", label: "方案 B", style: "圆点叙事", detail: "渐变圆点串联学校、世界与 AIGE", url: "/content/promo-vid/B-dot-zh/index.html?play" },
  { id: "blocks", label: "方案 C", style: "积木构建", detail: "柔和积木与空间运动组成 AIGE", url: "/content/promo-vid/C-blocks-zh/index.html?play" },
] as const;
const voices = [
  { id: "female_a", label: "女声 A · 明亮清晰", gender: "女声", note: "年轻成年女声，明亮、自信、清晰。" },
  { id: "female_b", label: "女声 B · 温暖灵动", gender: "女声", note: "成年女声，温暖有亲和力，表达灵动。" },
  { id: "female_c", label: "女声 C · 知性爽朗", gender: "女声", note: "成年女声，爽朗利落，解释有条理。" },
  { id: "male_a", label: "男声 A · 清亮好奇", gender: "男声", note: "年轻成年男声，清亮自然，像朋友一样讲知识。" },
  { id: "male_b", label: "男声 B · 温暖有力", gender: "男声", note: "成年男声，温暖饱满，节奏鲜明。" },
  { id: "male_c", label: "男声 C · 轻松机敏", gender: "男声", note: "年轻成年男声，轻快、有交流感。" },
  { id: "male_d", label: "男声 D · 温厚从容", gender: "男声", note: "温厚的中低音，像有经验的老师，平稳但有交流感。" },
  { id: "male_e", label: "男声 E · 沉着清晰", gender: "男声", note: "清晰有质感的成熟男声，讲解利落，情绪克制。" },
  { id: "male_f", label: "男声 F · 磁性有趣", gender: "男声", note: "略低、温暖的男声，以细微语气变化带出趣味。" },
] as const;
const durationTypes = [
  { id: "promo", label: "推广视频", default: [1, 1] as [number, number] },
  { id: "autonomy", label: "认知自治科普", default: [2, 2] as [number, number] },
  { id: "course", label: "课程", default: [5, 5] as [number, number] },
] as const;

export default function Home() {
  const [stage, setStage] = useState<"loading" | "gate" | "name" | "site">("loading");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>("课程展示");
  const [activeLesson, setActiveLesson] = useState<(typeof lessonCandidates)[number]["id"]>(lessonCandidates[0].id);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [lessonComment, setLessonComment] = useState("");
  const [activePromo, setActivePromo] = useState<(typeof promoCandidates)[number]["id"]>(promoCandidates[0].id);
  const [promoScores, setPromoScores] = useState<Record<string, number>>({});
  const [promoComment, setPromoComment] = useState("");
  const [activeAutonomy, setActiveAutonomy] = useState<(typeof autonomyCandidates)[number]["id"]>(autonomyCandidates[0].id);
  const [autonomyScores, setAutonomyScores] = useState<Record<string, number>>({});
  const [autonomyComment, setAutonomyComment] = useState("");
  const [voiceChoices, setVoiceChoices] = useState<string[]>([]);
  const [comment, setComment] = useState("");
  const [durationRange, setDurationRange] = useState<Record<(typeof durationTypes)[number]["id"], [number, number]>>(
    () => Object.fromEntries(durationTypes.map((type) => [type.id, type.default])) as Record<(typeof durationTypes)[number]["id"], [number, number]>
  );
  const [durationComment, setDurationComment] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/session", { cache: "no-store" }).then((res) => res.json()).then((data) => {
      const savedName = sessionStorage.getItem("aige-name") || "";
      setName(savedName);
      setStage(data.authorized ? (savedName ? "site" : "name") : "gate");
    }).catch(() => setStage("gate"));
  }, []);

  const greeting = useMemo(() => (name ? `${name}，你好` : "内容预览"), [name]);
  const selectedLesson = lessonCandidates.find((item) => item.id === activeLesson) ?? lessonCandidates[0];
  const ranking = useMemo(() => lessonCandidates.filter((item) => scores[item.id]).slice().sort((a, b) => (scores[b.id] - scores[a.id]) || lessonCandidates.indexOf(a) - lessonCandidates.indexOf(b)), [scores]);
  const selectedAutonomy = autonomyCandidates.find((item) => item.id === activeAutonomy) ?? autonomyCandidates[0];
  const autonomyRanking = useMemo(() => autonomyCandidates.filter((item) => autonomyScores[item.id]).slice().sort((a, b) => (autonomyScores[b.id] - autonomyScores[a.id]) || autonomyCandidates.indexOf(a) - autonomyCandidates.indexOf(b)), [autonomyScores]);
  const selectedPromo = promoCandidates.find((item) => item.id === activePromo) ?? promoCandidates[0];
  const promoRanking = useMemo(() => promoCandidates.filter((item) => promoScores[item.id]).slice().sort((a, b) => (promoScores[b.id] - promoScores[a.id]) || promoCandidates.indexOf(a) - promoCandidates.indexOf(b)), [promoScores]);
  const hasFemaleVoice = voiceChoices.some((id) => id.startsWith("female_"));
  const hasMaleVoice = voiceChoices.some((id) => id.startsWith("male_"));

  function toggleVoice(id: string) {
    setVoiceChoices((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  async function enter(e: FormEvent) {
    e.preventDefault(); setBusy(true); setMessage("");
    const res = await fetch("/api/gate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code }) });
    setBusy(false);
    if (res.ok) { setCode(""); setStage("name"); } else setMessage("邀请码不正确，请再试一次。");
  }

  function saveName(e: FormEvent) {
    e.preventDefault(); const clean = name.trim(); if (!clean) return;
    sessionStorage.setItem("aige-name", clean); setName(clean); setStage("site");
  }

  async function submitLessonRanking(e: FormEvent) {
    e.preventDefault();
    if (Object.keys(scores).length !== lessonCandidates.length) { setMessage("请先为五个方案全部评分。"); return; }
    setBusy(true); setMessage("");
    const res = await fetch("/api/course-ranking", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, scores, ranking: ranking.map((item) => item.id), comment: lessonComment }) });
    setBusy(false); setMessage(res.ok ? "课程方案评分已记录，谢谢。" : "提交失败，请稍后再试。");
  }

  async function submitAutonomyRanking(e: FormEvent) {
    e.preventDefault();
    if (Object.keys(autonomyScores).length !== autonomyCandidates.length) { setMessage("请先为六个视频全部评分。"); return; }
    setBusy(true); setMessage("");
    const res = await fetch("/api/autonomy-ranking", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, scores: autonomyScores, ranking: autonomyRanking.map((item) => item.id), comment: autonomyComment }) });
    setBusy(false); setMessage(res.ok ? "认知自治视频评分已记录，谢谢。" : "提交失败，请稍后再试。");
  }

  async function submitPromoRanking(e: FormEvent) {
    e.preventDefault();
    if (Object.keys(promoScores).length !== promoCandidates.length) { setMessage("请先为三个推广视频全部评分。"); return; }
    setBusy(true); setMessage("");
    const res = await fetch("/api/promo-ranking", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, scores: promoScores, ranking: promoRanking.map((item) => item.id), comment: promoComment }) });
    setBusy(false); setMessage(res.ok ? "推广视频评分已记录，谢谢。" : "提交失败，请稍后再试。");
  }

  async function submitChoice(e: FormEvent) {
    e.preventDefault();
    if (!hasFemaleVoice || !hasMaleVoice) { setMessage("请至少选择 1 位女声和 1 位男声。"); return; }
    setBusy(true); setMessage("");
    const res = await fetch("/api/vote", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, choices: voiceChoices, comment }) });
    setBusy(false); setMessage(res.ok ? "已收到并记录，谢谢你的选择。" : "提交失败，请稍后再试。");
  }

  async function submitDuration(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setMessage("");
    const res = await fetch("/api/video-duration", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name,
        promoMin: durationRange.promo[0], promoMax: durationRange.promo[1],
        autonomyMin: durationRange.autonomy[0], autonomyMax: durationRange.autonomy[1],
        courseMin: durationRange.course[0], courseMax: durationRange.course[1],
        comment: durationComment,
      }),
    });
    setBusy(false); setMessage(res.ok ? "时长偏好已记录，谢谢。" : "提交失败，请稍后再试。");
  }

  if (stage === "loading") return <main className="gate"><div><p className="eyebrow">AIGE / PRIVATE PREVIEW</p><div className="loader" /></div></main>;
  if (stage === "gate") return <main className="gate"><section className="gate-card"><p className="eyebrow">AIGE / PRIVATE PREVIEW</p><h1>内容评审</h1><p className="muted">请输入邀请码继续</p><form onSubmit={enter} className="stack"><label htmlFor="invite">邀请码</label><input id="invite" type="password" value={code} onChange={(e) => setCode(e.target.value)} autoFocus autoComplete="off" /><button disabled={busy || !code}>{busy ? "验证中…" : "进入"}</button>{message && <p className="error" role="alert">{message}</p>}</form></section></main>;
  if (stage === "name") return <main className="gate"><section className="gate-card"><p className="eyebrow">WELCOME</p><h1>您的名字</h1><p className="muted">请使用真名，您的选择和建议将会被记录。</p><form onSubmit={saveName} className="stack"><label htmlFor="name">真实姓名</label><input id="name" value={name} onChange={(e) => setName(e.target.value)} autoFocus maxLength={40} /><button disabled={!name.trim()}>继续</button></form></section></main>;

  return <main className="app-shell">
    <header className="topbar"><a className="brand" href="#">AIGE <span>内容评审</span></a><div className="person"><span className="dot" />{greeting}</div></header>
    <nav className="tabs" aria-label="内容分类">{tabs.map((tab) => <button key={tab} className={activeTab === tab ? "active" : ""} onClick={() => { setActiveTab(tab); setMessage(""); }}>{tab}</button>)}</nav>
    <section className="content">
      {activeTab === "课程展示" && <CourseDemoTab name={name} />}
      {activeTab === "课程视频" && <div className="lesson-review">
        <div className="lesson-heading"><div><p className="eyebrow">LESSON 01 / 五个方案</p><h2>第一节：什么是人工智能</h2><p>依次观看五个版本，并按个人喜好为每个方案打 1–5 分。系统会自动生成你的排序。</p></div><div className="score-progress"><strong>{Object.keys(scores).length}/5</strong><span>已评分</span></div></div>
        <div className="candidate-tabs">{lessonCandidates.map((item) => <button key={item.id} className={activeLesson === item.id ? "active" : ""} onClick={() => setActiveLesson(item.id)}><span>{item.label}</span><small>{item.style}</small>{scores[item.id] && <b>{scores[item.id]} 分</b>}</button>)}</div>
        <div className="lesson-player"><div className="frame-wrap"><iframe key={selectedLesson.id} src={selectedLesson.url} title={`${selectedLesson.label} ${selectedLesson.style}`} allow="autoplay; fullscreen" allowFullScreen /></div><div className="player-caption"><div><strong>{selectedLesson.label} · {selectedLesson.style}</strong><p>{selectedLesson.detail}</p></div><a href={selectedLesson.url} target="_blank" rel="noreferrer">新窗口观看 ↗</a></div></div>
        <form className="lesson-form" onSubmit={submitLessonRanking}>
          <div className="score-list">{lessonCandidates.map((item) => <div className="score-item" key={item.id}><button type="button" className="score-name" onClick={() => { setActiveLesson(item.id); document.querySelector(".lesson-review")?.scrollIntoView({ behavior: "smooth" }); }}><span>{item.label}</span><strong>{item.style}</strong></button><div className="score-buttons" aria-label={`${item.label}评分`}>{[1,2,3,4,5].map((value) => <button type="button" key={value} className={(scores[item.id] ?? 0) >= value ? "filled" : ""} aria-label={`${value}分`} onClick={() => setScores((current) => ({ ...current, [item.id]: value }))}>{value}</button>)}</div><span className="score-value">{scores[item.id] ? `${scores[item.id]} 分` : "待评分"}</span></div>)}</div>
          <div className="ranking-panel"><p className="eyebrow">你的当前排序</p>{ranking.length ? <ol>{ranking.map((item) => <li key={item.id}><span>{item.label} · {item.style}</span><b>{scores[item.id]} 分</b></li>)}</ol> : <p className="muted">评分后将在这里显示排序。</p>}</div>
          <label className="comment-label" htmlFor="lesson-comment">补充建议 <span>选填</span></label><textarea id="lesson-comment" value={lessonComment} onChange={(e) => setLessonComment(e.target.value)} maxLength={500} placeholder="你喜欢或不喜欢哪些细节？" />
          <div className="submit-row"><button disabled={busy}>{busy ? "提交中…" : "提交课程评分"}</button>{message && <p className={message.includes("已记录") ? "success" : "error"} role="status">{message}</p>}</div>
        </form>
      </div>}
      {activeTab === "推广视频" && <div className="lesson-review promo-review">
        <div className="lesson-heading"><div><p className="eyebrow">PROMO VIDEO / 三个方案</p><h2>AIGE 推广视频评审</h2><p>依次观看三个版本，并按个人喜好为每个方案打 1–5 分。系统会自动生成你的排序。</p></div><div className="score-progress"><strong>{Object.keys(promoScores).length}/3</strong><span>已评分</span></div></div>
        <div className="candidate-tabs three-tabs">{promoCandidates.map((item) => <button key={item.id} className={activePromo === item.id ? "active" : ""} onClick={() => setActivePromo(item.id)}><span>{item.label}</span><small>{item.style}</small>{promoScores[item.id] && <b>{promoScores[item.id]} 分</b>}</button>)}</div>
        <div className="lesson-player"><div className="frame-wrap"><iframe key={selectedPromo.id} src={selectedPromo.url} title={`${selectedPromo.label} ${selectedPromo.style}`} allow="autoplay; fullscreen" allowFullScreen /></div><div className="player-caption"><div><strong>{selectedPromo.label} · {selectedPromo.style}</strong><p>{selectedPromo.detail}</p></div><a href={selectedPromo.url} target="_blank" rel="noreferrer">新窗口观看 ↗</a></div></div>
        <form className="lesson-form" onSubmit={submitPromoRanking}>
          <div className="score-list">{promoCandidates.map((item) => <div className="score-item" key={item.id}><button type="button" className="score-name" onClick={() => { setActivePromo(item.id); document.querySelector(".promo-review")?.scrollIntoView({ behavior: "smooth" }); }}><span>{item.label}</span><strong>{item.style}</strong></button><div className="score-buttons" aria-label={`${item.label}评分`}>{[1,2,3,4,5].map((value) => <button type="button" key={value} className={(promoScores[item.id] ?? 0) >= value ? "filled" : ""} aria-label={`${value}分`} onClick={() => setPromoScores((current) => ({ ...current, [item.id]: value }))}>{value}</button>)}</div><span className="score-value">{promoScores[item.id] ? `${promoScores[item.id]} 分` : "待评分"}</span></div>)}</div>
          <div className="ranking-panel"><p className="eyebrow">你的当前排序</p>{promoRanking.length ? <ol>{promoRanking.map((item) => <li key={item.id}><span>{item.label} · {item.style}</span><b>{promoScores[item.id]} 分</b></li>)}</ol> : <p className="muted">评分后将在这里显示排序。</p>}</div>
          <label className="comment-label" htmlFor="promo-comment">补充建议 <span>选填</span></label><textarea id="promo-comment" value={promoComment} onChange={(e) => setPromoComment(e.target.value)} maxLength={500} placeholder="你喜欢或不喜欢哪些画面、节奏或信息表达？" />
          <div className="submit-row"><button disabled={busy}>{busy ? "提交中…" : "提交推广视频评分"}</button>{message && <p className={message.includes("已记录") ? "success" : "error"} role="status">{message}</p>}</div>
        </form>
      </div>}
      {activeTab === "认知自治" && <div className="lesson-review autonomy-review">
        <div className="lesson-heading"><div><p className="eyebrow">COGNITIVE AUTONOMY / 六个方案</p><h2>认知自治视频评审</h2><p>两组共六个中文版本。依次观看，并按个人喜好为每个方案打 1–5 分。</p></div><div className="score-progress"><strong>{Object.keys(autonomyScores).length}/6</strong><span>已评分</span></div></div>
        <div className="candidate-tabs six-tabs">{autonomyCandidates.map((item) => <button key={item.id} className={activeAutonomy === item.id ? "active" : ""} onClick={() => setActiveAutonomy(item.id)}><span>{item.group} · {item.label}</span><small>{item.style}</small>{autonomyScores[item.id] && <b>{autonomyScores[item.id]} 分</b>}</button>)}</div>
        <div className="lesson-player"><div className="frame-wrap"><iframe key={selectedAutonomy.id} src={selectedAutonomy.url} title={`${selectedAutonomy.label} ${selectedAutonomy.style}`} allow="autoplay; fullscreen" allowFullScreen /></div><div className="player-caption"><div><strong>{selectedAutonomy.label} · {selectedAutonomy.style}</strong><p>{selectedAutonomy.group} · {selectedAutonomy.detail}</p></div><a href={selectedAutonomy.url} target="_blank" rel="noreferrer">新窗口观看 ↗</a></div><div className="voice-warning"><strong>配音提示</strong><span>请忽略视频中目前的低质量配音。具体配音请到“配音挑选”界面进行评价。</span></div></div>
        <form className="lesson-form" onSubmit={submitAutonomyRanking}>
          <div className="score-list">{autonomyCandidates.map((item) => <div className="score-item" key={item.id}><button type="button" className="score-name" onClick={() => { setActiveAutonomy(item.id); document.querySelector(".autonomy-review")?.scrollIntoView({ behavior: "smooth" }); }}><span>{item.label}</span><strong>{item.style}</strong></button><div className="score-buttons" aria-label={`${item.label}评分`}>{[1,2,3,4,5].map((value) => <button type="button" key={value} className={(autonomyScores[item.id] ?? 0) >= value ? "filled" : ""} aria-label={`${value}分`} onClick={() => setAutonomyScores((current) => ({ ...current, [item.id]: value }))}>{value}</button>)}</div><span className="score-value">{autonomyScores[item.id] ? `${autonomyScores[item.id]} 分` : "待评分"}</span></div>)}</div>
          <div className="ranking-panel"><p className="eyebrow">你的当前排序</p>{autonomyRanking.length ? <ol>{autonomyRanking.map((item) => <li key={item.id}><span>{item.label} · {item.style}</span><b>{autonomyScores[item.id]} 分</b></li>)}</ol> : <p className="muted">评分后将在这里显示排序。</p>}</div>
          <label className="comment-label" htmlFor="autonomy-comment">补充建议 <span>选填</span></label><textarea id="autonomy-comment" value={autonomyComment} onChange={(e) => setAutonomyComment(e.target.value)} maxLength={500} placeholder="你喜欢或不喜欢哪些画面、节奏或叙事方式？" />
          <div className="submit-row"><button disabled={busy}>{busy ? "提交中…" : "提交认知自治评分"}</button>{message && <p className={message.includes("已记录") ? "success" : "error"} role="status">{message}</p>}</div>
        </form>
      </div>}
      {activeTab === "配音挑选" && <div className="audition voice-audition"><div className="intro"><p className="eyebrow">CHINESE VOICE AUDITION / 9 位候选人</p><h2>试听并选择你喜欢的声音</h2><p>共有 3 位女声和 6 位男声。请分别至少选择 1 位，也可以选择更多候选人。</p></div><form onSubmit={submitChoice}><div className="voice-selection-heading"><p className="choice-heading">试听与选择</p><div className="voice-requirements" aria-live="polite"><span className={hasFemaleVoice ? "done" : ""}>{hasFemaleVoice ? "✓ " : ""}女声至少 1 位</span><span className={hasMaleVoice ? "done" : ""}>{hasMaleVoice ? "✓ " : ""}男声至少 1 位</span><b>已选 {voiceChoices.length} 位</b></div></div><div className="voice-candidate-grid">{voices.map((voice) => { const selected = voiceChoices.includes(voice.id); return <article key={voice.id} className={`voice-pick-card ${selected ? "selected" : ""}`}><label className="voice-pick-selector"><input type="checkbox" name="voice" value={voice.id} checked={selected} onChange={() => toggleVoice(voice.id)} /><span className="check-mark" aria-hidden="true">{selected ? "✓" : ""}</span><span className="voice-pick-copy"><strong>{voice.label}</strong><small>{voice.gender} · {voice.note}</small></span></label><audio controls preload="none" src={`/audio/voice-auditions/${voice.id}.mp3`}>你的浏览器不支持音频播放。</audio></article>})}</div><label className="comment-label" htmlFor="comment">补充建议 <span>选填</span></label><textarea id="comment" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={500} placeholder="比如：我喜欢这些声音的自然感，但语速可以再慢一点……" /><div className="submit-row"><button disabled={busy}>{busy ? "提交中…" : "提交配音选择"}</button>{message && <p className={message.startsWith("已") ? "success" : "error"} role="status">{message}</p>}</div></form></div>}
      {activeTab === "视频时长" && <div className="audition duration-review"><div className="intro"><p className="eyebrow">VIDEO LENGTH / 3 种类型</p><h2>你期待的视频时长</h2><p>拖动每种视频类型的滑块两端，设置你能接受的时长范围（分钟）。</p></div><form onSubmit={submitDuration}><div className="duration-list">{durationTypes.map((type) => { const range = durationRange[type.id]; return <div className="duration-item" key={type.id}><div className="duration-item-head"><strong>{type.label}</strong><span className="duration-value">{range[0]}–{range[1]} 分钟</span></div><Slider min={0} max={15} step={0.5} value={range} onValueChange={(value) => setDurationRange((current) => ({ ...current, [type.id]: [value[0], value[1]] as [number, number] }))} /><div className="duration-scale"><span>0 分钟</span><span>15 分钟</span></div></div>; })}</div><label className="comment-label" htmlFor="duration-comment">补充建议 <span>选填</span></label><textarea id="duration-comment" value={durationComment} onChange={(e) => setDurationComment(e.target.value)} maxLength={500} placeholder="比如：课程视频如果拆成几个短片会更好……" /><div className="submit-row"><button disabled={busy}>{busy ? "提交中…" : "提交时长偏好"}</button>{message && <p className={message.includes("已记录") ? "success" : "error"} role="status">{message}</p>}</div></form></div>}
    </section>
    <footer>仅供内部评审 · 所有选择将被记录</footer>
  </main>;
}
