"use client";

import { FormEvent, useState } from "react";

type Row = { id:number; name:string; choice:string; comment:string; createdAt:string };
const voiceNames: Record<string,string> = { steady:"A · 沉稳叙事", warm:"B · 自然亲和", clear:"C · 清晰专业", bright:"D · 年轻活力" };

export default function Results() {
  const [code,setCode]=useState("");
  const [rows,setRows]=useState<Row[]|null>(null);
  const [error,setError]=useState("");
  async function load(e:FormEvent) {
    e.preventDefault(); setError("");
    const res=await fetch("/api/admin/results",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({code})});
    if(!res.ok){setError("查看码不正确");return}
    const data=await res.json(); setRows(data.rows);
  }
  return <main className="results-page"><div className="results-wrap"><p className="eyebrow">AIGE / RESULTS</p><h1>配音挑选结果</h1>{rows===null?<form className="stack results-login" onSubmit={load}><label htmlFor="admin">结果查看码</label><input id="admin" type="password" value={code} onChange={e=>setCode(e.target.value)} autoFocus/><button>查看结果</button>{error&&<p className="error">{error}</p>}</form>:<><p className="muted">共 {rows.length} 条提交记录</p><div className="results-list">{rows.map(row=><article key={row.id}><div><strong>{row.name}</strong><span>{new Date(row.createdAt).toLocaleString("zh-CN")}</span></div><b>{voiceNames[row.choice]||row.choice}</b>{row.comment&&<p>{row.comment}</p>}</article>)}</div></>}</div></main>;
}
