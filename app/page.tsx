"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

const tabs = ["课程视频", "推广视频", "认知自治", "配音挑选"] as const;
const voices = [
  { id: "steady", label: "A · 沉稳叙事", note: "克制、可信，适合课程讲解" },
  { id: "warm", label: "B · 自然亲和", note: "松弛、有温度，接近日常交流" },
  { id: "clear", label: "C · 清晰专业", note: "节奏明确，信息传达效率高" },
  { id: "bright", label: "D · 年轻活力", note: "轻快、有感染力，适合推广内容" },
] as const;

export default function Home() {
  const [stage, setStage] = useState<"loading" | "gate" | "name" | "site">("loading");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>("课程视频");
  const [choice, setChoice] = useState("");
  const [comment, setComment] = useState("");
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

  async function submitChoice(e: FormEvent) {
    e.preventDefault();
    if (!choice) { setMessage("请先选择一种配音风格。"); return; }
    setBusy(true); setMessage("");
    const res = await fetch("/api/vote", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, choice, comment }) });
    setBusy(false); setMessage(res.ok ? "已收到并记录，谢谢你的选择。" : "提交失败，请稍后再试。");
  }

  if (stage === "loading") return <main className="gate"><div><p className="eyebrow">AIGE / PRIVATE PREVIEW</p><div className="loader" /></div></main>;
  if (stage === "gate") return <main className="gate"><section className="gate-card"><p className="eyebrow">AIGE / PRIVATE PREVIEW</p><h1>内容评审</h1><p className="muted">请输入邀请码继续</p><form onSubmit={enter} className="stack"><label htmlFor="invite">邀请码</label><input id="invite" type="password" value={code} onChange={(e) => setCode(e.target.value)} autoFocus autoComplete="off" /><button disabled={busy || !code}>{busy ? "验证中…" : "进入"}</button>{message && <p className="error" role="alert">{message}</p>}</form></section></main>;
  if (stage === "name") return <main className="gate"><section className="gate-card"><p className="eyebrow">WELCOME</p><h1>您的名字</h1><p className="muted">请使用真名，您的选择和建议将会被记录。</p><form onSubmit={saveName} className="stack"><label htmlFor="name">真实姓名</label><input id="name" value={name} onChange={(e) => setName(e.target.value)} autoFocus maxLength={40} /><button disabled={!name.trim()}>继续</button></form></section></main>;

  return <main className="app-shell">
    <header className="topbar"><a className="brand" href="#">AIGE <span>内容评审</span></a><div className="person"><span className="dot" />{greeting}</div></header>
    <nav className="tabs" aria-label="内容分类">{tabs.map((tab) => <button key={tab} className={activeTab === tab ? "active" : ""} onClick={() => { setActiveTab(tab); setMessage(""); }}>{tab}</button>)}</nav>
    <section className="content">{activeTab !== "配音挑选" ? <div className="placeholder"><div className="placeholder-number">0{tabs.indexOf(activeTab) + 1}</div><div><p className="eyebrow">{activeTab}</p><h2>内容即将放入这里</h2><p>已为你预留完整展示区域。收到 HTML 后可直接接入。</p></div></div> : <div className="audition"><div className="intro"><p className="eyebrow">VOICE AUDITION</p><h2>请选择你最喜欢的配音风格</h2><p>试听素材接入后，每个候选卡片会显示播放器。现在可以先完成选择和意见提交。</p></div><form onSubmit={submitChoice}><div className="voice-grid">{voices.map((voice) => <label key={voice.id} className={`voice-card ${choice === voice.id ? "selected" : ""}`}><input type="radio" name="voice" value={voice.id} checked={choice === voice.id} onChange={() => setChoice(voice.id)} /><span className="radio-mark" /><strong>{voice.label}</strong><small>{voice.note}</small><span className="audio-placeholder">试听文件待上传</span></label>)}</div><label className="comment-label" htmlFor="comment">补充建议 <span>选填</span></label><textarea id="comment" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={500} placeholder="比如：语速可以再慢一点，情绪再克制一些……" /><div className="submit-row"><button disabled={busy}>{busy ? "提交中…" : "提交选择"}</button>{message && <p className={message.startsWith("已") ? "success" : "error"} role="status">{message}</p>}</div></form></div>}</section>
    <footer>仅供内部评审 · 所有选择将被记录</footer>
  </main>;
}
