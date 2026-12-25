import React,{useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'

function Table({labels,rows}){
  return <table><thead><tr>{labels.map(l=><th key={l}>{l}</th>)}</tr></thead>
    <tbody>{rows.map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody></table>
}
function App(){
  const [data,set]=useState(null),[notice,say]=useState(''),[name,rename]=useState(''),[level,filter]=useState(7)
  async function load(){
    try{
      const r=await fetch('/api')
      if(!r.ok)throw Error()
      set(await r.json())
    }catch{say('Check the local API connection.')}
  }
  useEffect(()=>{load();const timer=setInterval(load,5000);return ()=>clearInterval(timer)},[])
  async function change(id,holder){
    try {
      const r=await fetch('/assets',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,holder})})
      const result=await r.json()
      say(r.ok?'Updated '+id:result.error)
      await load()
    }catch{say('Update failed. Check the connection.')}
  }
  if(!data)return <p>{notice||'Loading…'}</p>
  return <><small>LOCAL LAB / SYNTHETIC DATA</small><h1>IT operations</h1>
    <section><h2>Security events</h2>
    <label>Minimum level <select value={level} onChange={e=>filter(Number(e.target.value))}>{[3,7,10,12].map(n=><option key={n}>{n}</option>)}</select></label>
    <Table labels={['Host','Severity','Event']} rows={data.events.filter(e=>e.severity>=level).map(e=>[e.host,e.severity,e.detail])}/></section>
    <section><h2>Network health</h2><Table labels={['Endpoint','Mean latency','Loss']} rows={data.rows.map(r=>[r.device,r.mean===null?'Offline':r.mean.toFixed(1)+' ms',r.loss*100+'%'])}/></section>
    <section><h2>Equipment</h2><label>Sample assignee <input maxLength="32" value={name} onChange={e=>rename(e.target.value)}/></label>
    <p role="status">{notice}</p><Table labels={['Asset','Assigned to','Action']} rows={data.assets.map(a=>[a.id,a.holder||'Available',
    <button onClick={()=>change(a.id,a.holder?null:name)}>{a.holder?'Return':'Assign'}</button>])}/></section></>
}
createRoot(document.getElementById('app')).render(<App/>)
