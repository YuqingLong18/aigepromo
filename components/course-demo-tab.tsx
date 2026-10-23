"use client";

import { FormEvent, useState } from "react";
import { courseDemos, demoLevels, levelNotes, type CourseDemo, type DemoLevel } from "@/lib/course-demos";

type Entry = { min: string; sec: string; text: string };
const emptyEntry = (): Entry => ({ min: "", sec: "", text: "" });

export function CourseDemoTab({ name }: { name: string }) {
  const [level, setLevel] = useState<DemoLevel>("小学");
  const videos = courseDemos.filter((d) => d.level === level);
  return <div className="demo-review">
    <div className="lesson-heading"><div><p className="eyebrow">COURSE DEMOS / 小青系列</p><h2>课程展示</h2><p>按学段观看课程示范视频。看到需要修改的地方，记下视频里的时间（几分几秒）并写下修改建议；同一个视频可以添加多条建议，然后提交。</p></div><div className="score-progress"><strong>{courseDemos.length}</strong><span>个视频</span></div></div>
    <div className="demo-levels" role="tablist" aria-label="学段">{demoLevels.map((l) => <button key={l} role="tab" aria-selected={level === l} className={level === l ? "active" : ""} onClick={() => setLevel(l)}><strong>{l}</strong><span>{courseDemos.filter((d) => d.level === l).length} 个视频</span></button>)}</div>
    <p className="demo-level-note">{levelNotes[level]}</p>
    <div className="demo-list">{videos.map((d) => <DemoCard key={d.id} demo={d} name={name} />)}</div>
  </div>;
}

function DemoCard({ demo, name }: { demo: CourseDemo; name: string }) {
  const [entries, setEntries] = useState<Entry[]>([emptyEntry()]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(0);
  const videoId = `demo-video-${demo.id}`;

  const update = (i: number, patch: Partial<Entry>) => setEntries((cur) => cur.map((e, j) => (j === i ? { ...e, ...patch } : e)));
  function fillCurrentTime(i: number) {
    const v = document.getElementById(videoId) as HTMLVideoElement | null;
    const t = Math.floor(v?.currentTime ?? 0);
    update(i, { min: String(Math.floor(t / 60)), sec: String(t % 60) });
  }

  async function submit(e: FormEvent) {
    e.preventDefault(); setMessage("");
    const filled = entries.filter((x) => x.min.trim() || x.sec.trim() || x.text.trim());
    if (!filled.length) { setMessage("请至少写一条修改建议。"); return; }
    const items = [];
    for (const [i, x] of filled.entries()) {
      const m = x.min.trim() === "" ? 0 : Number(x.min), s = x.sec.trim() === "" ? 0 : Number(x.sec);
      if (!x.min.trim() && !x.sec.trim()) { setMessage(`第 ${i + 1} 条：请填写时间（几分几秒）。`); return; }
      if (!Number.isInteger(m) || !Number.isInteger(s) || m < 0 || m > 59 || s < 0 || s > 59) { setMessage(`第 ${i + 1} 条：时间格式不正确（分 0–59，秒 0–59）。`); return; }
      if (!x.text.trim()) { setMessage(`第 ${i + 1} 条：请填写修改建议。`); return; }
      items.push({ timeSec: m * 60 + s, suggestion: x.text.trim() });
    }
    setBusy(true);
    const res = await fetch("/api/course-demo-feedback", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, videoId: demo.id, items }) }).catch(() => null);
    setBusy(false);
    if (res?.ok) { setSent((n) => n + items.length); setEntries([emptyEntry()]); setMessage(`已记录 ${items.length} 条建议，谢谢。可以继续添加。`); }
    else setMessage("提交失败，请稍后再试。");
  }

  return <article className="demo-card">
    <div className="demo-card-head"><div><p className="eyebrow">{demo.book}</p><h3>{demo.lesson} · {demo.title}</h3></div><span className="demo-length">{demo.length}{sent > 0 && <b>已提交 {sent} 条</b>}</span></div>
    <div className="demo-video"><video id={videoId} controls preload="metadata" playsInline poster={`/videos/course-demo/${demo.id}.jpg`} src={`/videos/course-demo/${demo.id}.mp4`}>你的浏览器不支持视频播放。</video></div>
    <form className="demo-feedback" onSubmit={submit}>
      <p className="demo-feedback-title">修改建议</p>
      {entries.map((x, i) => <div className="fb-row" key={i}>
        <div className="fb-time">
          <span className="fb-index">{i + 1}</span>
          <label className="fb-num"><input inputMode="numeric" aria-label={`第${i + 1}条 分`} value={x.min} onChange={(e) => update(i, { min: e.target.value.replace(/\D/g, "").slice(0, 2) })} placeholder="0" /><span>分</span></label>
          <label className="fb-num"><input inputMode="numeric" aria-label={`第${i + 1}条 秒`} value={x.sec} onChange={(e) => update(i, { sec: e.target.value.replace(/\D/g, "").slice(0, 2) })} placeholder="00" /><span>秒</span></label>
          <button type="button" className="fb-now" onClick={() => fillCurrentTime(i)} title="填入视频当前播放到的时间">取当前时间</button>
          {entries.length > 1 && <button type="button" className="fb-remove" onClick={() => setEntries((cur) => cur.filter((_, j) => j !== i))} aria-label={`删除第${i + 1}条`}>删除</button>}
        </div>
        <textarea aria-label={`第${i + 1}条 修改建议`} value={x.text} onChange={(e) => update(i, { text: e.target.value })} maxLength={1000} placeholder="这个时间点哪里需要修改？例如：字幕有错字、画面和旁白不一致、讲解不准确……" />
      </div>)}
      <div className="fb-actions">
        <button type="button" className="fb-add" onClick={() => setEntries((cur) => [...cur, emptyEntry()])} disabled={entries.length >= 30}>＋ 再加一条建议</button>
        <div className="submit-row"><button disabled={busy}>{busy ? "提交中…" : "提交这个视频的建议"}</button>{message && <p className={message.startsWith("已记录") ? "success" : "error"} role="status">{message}</p>}</div>
      </div>
    </form>
  </article>;
}
