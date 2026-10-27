"use client";

import { FormEvent, useState } from "react";
import { books, chaptersOf, courseDemos, formatTime, verdictLabel, verdicts } from "@/lib/course-demos";

type VoiceRow = { id:number; name:string; choice:string; comment:string; createdAt:string };
type CourseRow = { id:number; name:string; scores:string; ranking:string; comment:string; createdAt:string };
type AutonomyRow = CourseRow;
type PromoRow = CourseRow;
type DemoRow = { id:number; name:string; videoId:string; verdict:string; comment:string; videoVersion:string; items:{ timeSec:number; category:string; suggestion:string }[]; createdAt:string };
type DurationRow = { id:number; name:string; promoMin:number; promoMax:number; autonomyMin:number; autonomyMax:number; courseMin:number; courseMax:number; comment:string; createdAt:string };
const voiceNames: Record<string,string> = {
  female_a:"女声 A · 明亮清晰", female_b:"女声 B · 温暖灵动", female_c:"女声 C · 知性爽朗",
  male_a:"男声 A · 清亮好奇", male_b:"男声 B · 温暖有力", male_c:"男声 C · 轻松机敏", male_d:"男声 D · 温厚从容", male_e:"男声 E · 沉着清晰", male_f:"男声 F · 磁性有趣",
  zf_xiaoxiao:"zf_xiaoxiao · 女声（旧版）", zf_xiaoyi:"zf_xiaoyi · 女声（旧版）", zf_xiaobei:"zf_xiaobei · 女声（旧版）", zf_026:"zf_026 · 女声（旧版）", zf_084:"zf_084 · 女声（旧版）",
  zm_yunxi:"zm_yunxi · 男声（旧版）", zm_yunyang:"zm_yunyang · 男声（旧版）", zm_yunjian:"zm_yunjian · 男声（旧版）", zm_yunxia:"zm_yunxia · 男声（旧版）", zm_031:"zm_031 · 男声（旧版）", zm_057:"zm_057 · 男声（旧版）", zm_016:"zm_016 · 男声（旧版）",
  steady:"A · 沉稳叙事（旧版）", warm:"B · 自然亲和（旧版）", clear:"C · 清晰专业（旧版）", bright:"D · 年轻活力（旧版）",
};
const courseNames: Record<string,string> = { "black-gold":"方案 1 · 黑金原版", "minimal-math":"方案 2 · 极简数学", "flat-vector":"方案 3 · 扁平矢量", "paper-collage":"方案 4 · 纸张拼贴", "voiced-minimal":"方案 5 · 极简数学配音版" };
const autonomyNames: Record<string,string> = { dots:"A1 · 句号，由你落下", blocks:"A2 · 积木", lines:"A3 · 顺着线，问下去", "model-mirror":"B1 · 一个模型，照见你的思考", "wrong-answer":"B2 · 你为什么会相信那个错的答案", "two-red-books":"B3 · 两本红皮书" };
const promoNames: Record<string,string> = { keynote:"方案 A · Keynote 粒子", dot:"方案 B · 圆点叙事", blocks:"方案 C · 积木构建" };
// one CSV row per suggestion (a submission with no timed suggestions still gets one row); the BOM lets Excel open the Chinese text
function exportDemoCsv(rows:DemoRow[]) {
  const q=(v:string)=>`"${v.replace(/"/g,'""')}"`;
  const lines=[["学段","章节","课","视频文件","视频版本","提交人","提交时间","总体评价","整体意见","视频时间","问题类型","修改建议"].map(q).join(",")];
  for(const row of rows){
    const d=courseDemos.find(x=>x.id===row.videoId);
    const head=[books.find(b=>b.id===d?.book)?.label??"",d?.chapterTitle??"",d?`${d.lessonLabel} ${d.title}`:row.videoId,row.videoId,row.videoVersion,row.name,new Date(row.createdAt).toLocaleString("zh-CN"),verdictLabel(row.verdict),row.comment];
    if(!row.items.length) lines.push([...head,"","",""].map(q).join(","));
    for(const it of row.items) lines.push([...head,formatTime(it.timeSec),it.category,it.suggestion].map(q).join(","));
  }
  const url=URL.createObjectURL(new Blob(["\ufeff"+lines.join("\r\n")],{type:"text/csv;charset=utf-8"}));
  const a=document.createElement("a"); a.href=url; a.download=`课程展示反馈-${new Date().toISOString().slice(0,10)}.csv`; a.click(); URL.revokeObjectURL(url);
}
function DemoResults({ rows }:{ rows:DemoRow[] }) {
  const [book,setBook]=useState(books[0]?.id ?? "");
  const tally=(rs:DemoRow[])=>verdicts.map(v=>({...v,n:rs.filter(r=>r.verdict===v.id).length})).filter(v=>v.n);
  return <section className="result-section">
    <div className="result-section-head"><div><h2>课程展示反馈</h2><p className="muted">共 {rows.length} 次提交，{rows.reduce((n,r)=>n+r.items.length,0)} 条时间点建议，涉及 {new Set(rows.map(r=>r.videoId)).size} 课</p></div>{rows.length>0&&<button type="button" onClick={()=>exportDemoCsv(rows)}>导出 CSV</button>}</div>
    <div className="result-filter">{books.map(b=>{const n=rows.filter(r=>courseDemos.find(d=>d.id===r.videoId)?.book===b.id).length;return <button type="button" key={b.id} className={book===b.id?"on":""} onClick={()=>setBook(b.id)}>{b.label} · {n} 次</button>})}</div>
    {chaptersOf(book).map(c=>{const ls=c.lessons.filter(d=>rows.some(r=>r.videoId===d.id));if(!ls.length)return null;return <div key={c.chapter}><h3 className="demo-result-chapter">{c.title}</h3>{ls.map(d=>{const rs=rows.filter(r=>r.videoId===d.id);return <div key={d.id} className="demo-result-video"><h3>{d.lessonLabel} {d.title} <span>{rs.length} 次提交 · {rs.reduce((n,r)=>n+r.items.length,0)} 条建议</span></h3><div className="demo-result-verdicts">{tally(rs).map(v=><b key={v.id} className={`rv-${v.id}`}>{v.label} ×{v.n}</b>)}</div><div className="results-list">{rs.map(row=><article key={row.id}><div><strong>{row.name} {row.verdict&&<b className={`result-verdict rv-${row.verdict}`}>{verdictLabel(row.verdict)}</b>}</strong><span>{new Date(row.createdAt).toLocaleString("zh-CN")}{row.videoVersion?` · 视频版本 ${row.videoVersion}`:" · 旧版视频"}</span></div>{row.items.length>0&&<ol className="result-ranking demo-result-items">{row.items.map((it,i)=><li key={i}><b>{formatTime(it.timeSec)}</b><span>{it.category&&<em className="result-cat">{it.category}</em>}{it.suggestion}</span></li>)}</ol>}{row.comment&&<p>{row.comment}</p>}</article>)}</div></div>})}</div>})}
  </section>;
}
function parseVoiceChoices(value:string) {
  try {
    const parsed=JSON.parse(value);
    if(Array.isArray(parsed)) return parsed.filter((item):item is string=>typeof item==="string");
  } catch {}
  return [value];
}

export default function Results() {
  const [code,setCode]=useState("");
  const [voiceRows,setVoiceRows]=useState<VoiceRow[]|null>(null);
  const [courseRows,setCourseRows]=useState<CourseRow[]>([]);
  const [autonomyRows,setAutonomyRows]=useState<AutonomyRow[]>([]);
  const [promoRows,setPromoRows]=useState<PromoRow[]>([]);
  const [durationRows,setDurationRows]=useState<DurationRow[]>([]);
  const [demoRows,setDemoRows]=useState<DemoRow[]>([]);
  const [error,setError]=useState("");
  async function load(e:FormEvent) {
    e.preventDefault(); setError("");
    const res=await fetch("/api/admin/results",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({code})});
    if(!res.ok){setError("查看码不正确");return}
    const data=await res.json(); setVoiceRows(data.rows); setCourseRows(data.courseRows ?? []); setAutonomyRows(data.autonomyRows ?? []); setPromoRows(data.promoRows ?? []); setDurationRows(data.durationRows ?? []); setDemoRows(data.demoRows ?? []);
  }
  return <main className="results-page"><div className="results-wrap"><p className="eyebrow">AIGE / RESULTS</p><h1>评审结果</h1>{voiceRows===null?<form className="stack results-login" onSubmit={load}><label htmlFor="admin">结果查看码</label><input id="admin" type="password" value={code} onChange={e=>setCode(e.target.value)} autoFocus/><button>查看结果</button>{error&&<p className="error">{error}</p>}</form>:<>
    <DemoResults rows={demoRows} />
    <section className="result-section"><h2>课程视频评分</h2><p className="muted">共 {courseRows.length} 条提交记录</p><div className="results-list">{courseRows.map(row=>{const scores=JSON.parse(row.scores) as Record<string,number>;const ranking=JSON.parse(row.ranking) as string[];return <article key={row.id}><div><strong>{row.name}</strong><span>{new Date(row.createdAt).toLocaleString("zh-CN")}</span></div><ol className="result-ranking">{ranking.map((id,index)=><li key={id}><span>{index+1}. {courseNames[id]||id}</span><b>{scores[id]} 分</b></li>)}</ol>{row.comment&&<p>{row.comment}</p>}</article>})}</div></section>
    <section className="result-section"><h2>推广视频评分</h2><p className="muted">共 {promoRows.length} 条提交记录</p><div className="results-list">{promoRows.map(row=>{const scores=JSON.parse(row.scores) as Record<string,number>;const ranking=JSON.parse(row.ranking) as string[];return <article key={row.id}><div><strong>{row.name}</strong><span>{new Date(row.createdAt).toLocaleString("zh-CN")}</span></div><ol className="result-ranking">{ranking.map((id,index)=><li key={id}><span>{index+1}. {promoNames[id]||id}</span><b>{scores[id]} 分</b></li>)}</ol>{row.comment&&<p>{row.comment}</p>}</article>})}</div></section>
    <section className="result-section"><h2>认知自治评分</h2><p className="muted">共 {autonomyRows.length} 条提交记录</p><div className="results-list">{autonomyRows.map(row=>{const scores=JSON.parse(row.scores) as Record<string,number>;const ranking=JSON.parse(row.ranking) as string[];return <article key={row.id}><div><strong>{row.name}</strong><span>{new Date(row.createdAt).toLocaleString("zh-CN")}</span></div><ol className="result-ranking">{ranking.map((id,index)=><li key={id}><span>{index+1}. {autonomyNames[id]||id}</span><b>{scores[id]} 分</b></li>)}</ol>{row.comment&&<p>{row.comment}</p>}</article>})}</div></section>
    <section className="result-section"><h2>配音挑选</h2><p className="muted">共 {voiceRows.length} 条提交记录</p><div className="results-list">{voiceRows.map(row=><article key={row.id}><div><strong>{row.name}</strong><span>{new Date(row.createdAt).toLocaleString("zh-CN")}</span></div><div className="voice-result-picks">{parseVoiceChoices(row.choice).map(id=><b key={id}>{voiceNames[id]||id}</b>)}</div>{row.comment&&<p>{row.comment}</p>}</article>)}</div></section>
    <section className="result-section"><h2>视频时长偏好</h2><p className="muted">共 {durationRows.length} 条提交记录</p><div className="results-list">{durationRows.map(row=><article key={row.id}><div><strong>{row.name}</strong><span>{new Date(row.createdAt).toLocaleString("zh-CN")}</span></div><ol className="result-ranking"><li><span>推广视频</span><b>{row.promoMin}–{row.promoMax} 分钟</b></li><li><span>认知自治科普</span><b>{row.autonomyMin}–{row.autonomyMax} 分钟</b></li><li><span>课程</span><b>{row.courseMin}–{row.courseMax} 分钟</b></li></ol>{row.comment&&<p>{row.comment}</p>}</article>)}</div></section>
  </>}</div></main>;
}
