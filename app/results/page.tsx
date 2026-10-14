"use client";

import { FormEvent, useState } from "react";

type VoiceRow = { id:number; name:string; choice:string; comment:string; createdAt:string };
type CourseRow = { id:number; name:string; scores:string; ranking:string; comment:string; createdAt:string };
const voiceNames: Record<string,string> = { steady:"A · 沉稳叙事", warm:"B · 自然亲和", clear:"C · 清晰专业", bright:"D · 年轻活力" };
const courseNames: Record<string,string> = { "black-gold":"方案 1 · 黑金原版", "minimal-math":"方案 2 · 极简数学", "flat-vector":"方案 3 · 扁平矢量", "paper-collage":"方案 4 · 纸张拼贴", "voiced-minimal":"方案 5 · 极简数学配音版" };

export default function Results() {
  const [code,setCode]=useState("");
  const [voiceRows,setVoiceRows]=useState<VoiceRow[]|null>(null);
  const [courseRows,setCourseRows]=useState<CourseRow[]>([]);
  const [error,setError]=useState("");
  async function load(e:FormEvent) {
    e.preventDefault(); setError("");
    const res=await fetch("/api/admin/results",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({code})});
    if(!res.ok){setError("查看码不正确");return}
    const data=await res.json(); setVoiceRows(data.rows); setCourseRows(data.courseRows ?? []);
  }
  return <main className="results-page"><div className="results-wrap"><p className="eyebrow">AIGE / RESULTS</p><h1>评审结果</h1>{voiceRows===null?<form className="stack results-login" onSubmit={load}><label htmlFor="admin">结果查看码</label><input id="admin" type="password" value={code} onChange={e=>setCode(e.target.value)} autoFocus/><button>查看结果</button>{error&&<p className="error">{error}</p>}</form>:<>
    <section className="result-section"><h2>课程视频评分</h2><p className="muted">共 {courseRows.length} 条提交记录</p><div className="results-list">{courseRows.map(row=>{const scores=JSON.parse(row.scores) as Record<string,number>;const ranking=JSON.parse(row.ranking) as string[];return <article key={row.id}><div><strong>{row.name}</strong><span>{new Date(row.createdAt).toLocaleString("zh-CN")}</span></div><ol className="result-ranking">{ranking.map((id,index)=><li key={id}><span>{index+1}. {courseNames[id]||id}</span><b>{scores[id]} 分</b></li>)}</ol>{row.comment&&<p>{row.comment}</p>}</article>})}</div></section>
    <section className="result-section"><h2>配音挑选</h2><p className="muted">共 {voiceRows.length} 条提交记录</p><div className="results-list">{voiceRows.map(row=><article key={row.id}><div><strong>{row.name}</strong><span>{new Date(row.createdAt).toLocaleString("zh-CN")}</span></div><b>{voiceNames[row.choice]||row.choice}</b>{row.comment&&<p>{row.comment}</p>}</article>)}</div></section>
  </>}</div></main>;
}
