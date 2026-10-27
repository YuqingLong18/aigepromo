"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { bookNotes, books, categories, chaptersOf, courseDemos, demoById, formatTime, posterUrl, verdicts, videoUrl, type CourseDemo } from "@/lib/course-demos";

// a reviewer's unsent feedback on one lesson; kept per lesson (and in localStorage) so switching lessons loses nothing
type Item = { time: string; category: string; text: string };
type Draft = { verdict: string; comment: string; items: Item[] };
const emptyDraft = (): Draft => ({ verdict: "", comment: "", items: [] });
const isEmpty = (d?: Draft) => !d || (!d.verdict && !d.comment.trim() && d.items.every((x) => !x.text.trim()));
const DRAFTS_KEY = "aige-demo-drafts";
const LAST_KEY = "aige-demo-last";
const load = <T,>(key: string, fallback: T): T => { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) as T : fallback; } catch { return fallback; } };
const save = (key: string, value: unknown) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };
// "1:23" or "83" -> 83; null when it can't be read
function parseTime(s: string) {
  const m = s.trim().replace("：", ":").match(/^(?:(\d{1,2}):)?(\d{1,2})$/);
  if (!m) return null;
  const sec = Number(m[1] ?? 0) * 60 + Number(m[2]);
  return m[1] !== undefined && Number(m[2]) > 59 ? null : sec;
}

export function CourseDemoTab({ name }: { name: string }) {
  // this tab only mounts in the browser (after the invite-code check), so reading location and localStorage here is safe
  const [activeId, setActiveId] = useState(() =>
    [decodeURIComponent(location.hash.replace(/^#lesson=/, "")), load<string>(LAST_KEY, "")].find((id) => id && demoById(id)) ?? courseDemos[0]?.id ?? "");
  const [drafts, setDrafts] = useState<Record<string, Draft>>(() => load<Record<string, Draft>>(DRAFTS_KEY, {}));
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    fetch(`/api/course-demo-feedback?name=${encodeURIComponent(name)}`, { cache: "no-store" }).then((r) => r.json()).then((d) => setCounts(d.counts ?? {})).catch(() => {});
  }, [name]);

  const demo = demoById(activeId) ?? courseDemos[0];
  if (!demo) return <p className="muted">还没有课程视频。</p>;
  const chapters = chaptersOf(demo.book);
  const chapter = chapters.find((c) => c.chapter === demo.chapter) ?? chapters[0];
  const flat = chapters.flatMap((c) => c.lessons);
  const pos = flat.findIndex((d) => d.id === demo.id);

  function open(id: string) {
    setActiveId(id); save(LAST_KEY, id); save(`${LAST_KEY}-${demoById(id)?.book}`, id);
    history.replaceState(null, "", `#lesson=${encodeURIComponent(id)}`);
  }
  function setDraft(id: string, draft: Draft) {
    setDrafts((cur) => { const next = { ...cur }; if (isEmpty(draft)) delete next[id]; else next[id] = draft; save(DRAFTS_KEY, next); return next; });
  }
  const done = (ls: CourseDemo[]) => ls.filter((d) => counts[d.id]).length;
  const mark = (id: string) => counts[id] ? <b className="lv-done" title="已提交反馈">✓</b> : !isEmpty(drafts[id]) ? <b className="lv-draft" title="有未提交的草稿">草稿</b> : null;

  return <div className="demo-review">
    <div className="lesson-heading"><div><p className="eyebrow">COURSE VIDEOS / 小青系列</p><h2>课程展示</h2><p>先选学段，再选章节和课。看完后给出总体评价；看到需要修改的地方，点“在此处添加建议”记下时间和问题。</p></div><div className="score-progress"><strong>{done(courseDemos)}/{courseDemos.length}</strong><span>你已反馈的课</span></div></div>

    <div className="demo-levels" role="tablist" aria-label="学段">{books.map((b) => { const ls = courseDemos.filter((d) => d.book === b.id); return <button key={b.id} role="tab" aria-selected={demo.book === b.id} className={demo.book === b.id ? "active" : ""} onClick={() => demo.book !== b.id && open([load<string>(`${LAST_KEY}-${b.id}`, ""), ls[0].id].find((id) => demoById(id)?.book === b.id)!)}><strong>{b.label}</strong><span>{ls.length} 课 · 已反馈 {done(ls)}</span></button>; })}</div>
    <p className="demo-level-note">{books.find((b) => b.id === demo.book)?.name} · {bookNotes[demo.book]}</p>

    <nav className="chapter-tabs" aria-label="章节">{chapters.map((c) => <button key={c.chapter} className={c.chapter === chapter.chapter ? "active" : ""} onClick={() => c.chapter !== chapter.chapter && open(c.lessons[0].id)}><span>{c.title.split(" ")[0]}</span><strong>{c.title.split(" ").slice(1).join(" ")}</strong><small>{done(c.lessons)}/{c.lessons.length}</small></button>)}</nav>

    <div className="demo-layout">
      <ol className="lesson-list" aria-label="课">{chapter.lessons.map((d) => <li key={d.id}><button className={d.id === demo.id ? "active" : ""} aria-current={d.id === demo.id} onClick={() => open(d.id)}><span>{d.lessonLabel}</span><strong>{d.title}</strong><small>{d.length}</small>{mark(d.id)}</button></li>)}</ol>
      <LessonPanel key={demo.id} demo={demo} name={name} draft={drafts[demo.id] ?? emptyDraft()} onDraft={(d) => setDraft(demo.id, d)}
        sent={counts[demo.id] ?? 0} onSent={() => setCounts((c) => ({ ...c, [demo.id]: (c[demo.id] ?? 0) + 1 }))}
        prev={flat[pos - 1]} next={flat[pos + 1]} onOpen={(id) => { open(id); document.querySelector(".demo-layout")?.scrollIntoView({ behavior: "smooth" }); }} />
    </div>
  </div>;
}

function LessonPanel({ demo, name, draft, onDraft, sent, onSent, prev, next, onOpen }: {
  demo: CourseDemo; name: string; draft: Draft; onDraft: (d: Draft) => void; sent: number; onSent: () => void;
  prev?: CourseDemo; next?: CourseDemo; onOpen: (id: string) => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [now, setNow] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [justSent, setJustSent] = useState(false);
  const patch = (p: Partial<Draft>) => { setMessage(""); setJustSent(false); onDraft({ ...draft, ...p }); };
  const patchItem = (i: number, p: Partial<Item>) => patch({ items: draft.items.map((x, j) => (j === i ? { ...x, ...p } : x)) });

  function addAtCurrentTime() {
    const v = video.current; v?.pause();
    const t = Math.floor(v?.currentTime ?? 0);
    patch({ items: [...draft.items, { time: formatTime(t), category: "", text: "" }].sort((a, b) => (parseTime(a.time) ?? 0) - (parseTime(b.time) ?? 0)) });
    setTimeout(() => document.querySelector<HTMLTextAreaElement>(`textarea[data-time="${formatTime(t)}"]`)?.focus(), 0);
  }
  function seek(time: string) {
    const t = parseTime(time); const v = video.current;
    if (t === null || !v) return;
    v.currentTime = t; v.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function submit(e: FormEvent) {
    e.preventDefault(); setMessage("");
    if (!draft.verdict) { setMessage("请先选择总体评价。"); return; }
    const items = [];
    for (const [i, x] of draft.items.entries()) {
      if (!x.text.trim()) continue;
      const t = parseTime(x.time);
      if (t === null) { setMessage(`第 ${i + 1} 条建议的时间看不懂，请写成“分:秒”，例如 1:23。`); return; }
      items.push({ timeSec: t, category: x.category, suggestion: x.text.trim() });
    }
    setBusy(true);
    const res = await fetch("/api/course-demo-feedback", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, videoId: demo.id, verdict: draft.verdict, comment: draft.comment, items }) }).catch(() => null);
    setBusy(false);
    if (res?.ok) { onDraft(emptyDraft()); onSent(); setJustSent(true); setMessage(`已记录${items.length ? `（${items.length} 条时间点建议）` : ""}，谢谢！`); }
    else setMessage("提交失败，请稍后再试。草稿已保存在本机，不会丢失。");
  }

  return <article className="demo-card">
    <div className="demo-card-head"><div><p className="eyebrow">{demo.chapterTitle} · {demo.lessonLabel}</p><h3>{demo.title}</h3></div><span className="demo-length">{demo.length} · 版本 {demo.version}{sent > 0 && <b>你已提交 {sent} 次</b>}</span></div>
    <div className="demo-video"><video ref={video} controls preload="metadata" playsInline poster={posterUrl(demo.id)} src={videoUrl(demo.id)} onTimeUpdate={(e) => setNow(Math.floor(e.currentTarget.currentTime))} onSeeked={(e) => setNow(Math.floor(e.currentTarget.currentTime))}>你的浏览器不支持视频播放。</video></div>
    <div className="lesson-nav">
      {prev ? <button type="button" onClick={() => onOpen(prev.id)}>← 上一课<small>{prev.title}</small></button> : <span />}
      {next ? <button type="button" onClick={() => onOpen(next.id)}>下一课 →<small>{next.title}</small></button> : <span />}
    </div>

    <form className="demo-feedback" onSubmit={submit}>
      <fieldset className="fb-step">
        <legend><i>1</i>总体评价 <span>必选</span></legend>
        <div className="verdicts">{verdicts.map((v) => <label key={v.id} className={`verdict verdict-${v.id} ${draft.verdict === v.id ? "on" : ""}`}><input type="radio" name={`verdict-${demo.id}`} value={v.id} checked={draft.verdict === v.id} onChange={() => patch({ verdict: v.id })} /><strong>{v.label}</strong><small>{v.hint}</small></label>)}</div>
      </fieldset>

      <fieldset className="fb-step">
        <legend><i>2</i>时间点建议 <span>选填，可加多条</span></legend>
        <p className="fb-help">看到问题时点下面的按钮：视频会暂停，并自动记下当前时间。</p>
        {draft.items.map((x, i) => <div className="fb-row" key={i}>
          <div className="fb-time">
            <button type="button" className="fb-seek" onClick={() => seek(x.time)} title="跳到这个时间">▶</button>
            <input className={`fb-clock ${parseTime(x.time) === null ? "bad" : ""}`} aria-label={`第${i + 1}条 时间（分:秒）`} value={x.time} onChange={(e) => patchItem(i, { time: e.target.value.slice(0, 5) })} />
            <div className="fb-cats" role="group" aria-label="问题类型">{categories.map((c) => <button type="button" key={c} className={x.category === c ? "on" : ""} aria-pressed={x.category === c} onClick={() => patchItem(i, { category: x.category === c ? "" : c })}>{c}</button>)}</div>
            <button type="button" className="fb-remove" onClick={() => patch({ items: draft.items.filter((_, j) => j !== i) })} aria-label={`删除第${i + 1}条`}>删除</button>
          </div>
          <textarea data-time={x.time} aria-label={`第${i + 1}条 修改建议`} value={x.text} onChange={(e) => patchItem(i, { text: e.target.value })} maxLength={1000} placeholder="这里有什么问题？应该怎么改？例如：字幕“神经元”写成了“神精元”。" />
        </div>)}
        <button type="button" className="fb-add" onClick={addAtCurrentTime} disabled={draft.items.length >= 50}>＋ 在 {formatTime(now)} 处添加建议</button>
      </fieldset>

      <fieldset className="fb-step">
        <legend><i>3</i>整体意见 <span>选填</span></legend>
        <textarea value={draft.comment} onChange={(e) => patch({ comment: e.target.value })} maxLength={2000} placeholder="不针对某个时间点的意见，例如：节奏偏快、讲解很清楚、建议补充一个例子……" />
      </fieldset>

      <div className="submit-row">
        <button disabled={busy}>{busy ? "提交中…" : "提交本课反馈"}</button>
        {message && <p className={message.startsWith("已记录") ? "success" : "error"} role="status">{message}</p>}
        {justSent && next && <button type="button" className="fb-next" onClick={() => onOpen(next.id)}>继续看下一课：{next.title} →</button>}
      </div>
      {!justSent && !isEmpty(draft) && <p className="fb-draft-note">草稿会自动保存在这台电脑上，换课或刷新页面都不会丢失。</p>}
    </form>
  </article>;
}
