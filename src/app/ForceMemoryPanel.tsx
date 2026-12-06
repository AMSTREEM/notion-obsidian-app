import { useEffect, useMemo, useState } from 'react'
import { Brain, Check, Pencil, Plus, Trash2, X } from 'lucide-react'
import {
  addForceMemory, correctForceMemory, deleteForceMemory, emptyForceMemoryStore,
  parseForceMemoryStore, resurfaceForceMemories, detectForceMemoryPatterns, type ForceMemoryCategory, type ForceMemoryStore,
} from '../lib/force-memory'
import '../styles/force-memory-panel.css'

const KEY = 'forma.force.memory'
const categories: ForceMemoryCategory[] = ['principle','ambition','decision','experience','preference','pattern','knowledge']

export default function ForceMemoryPanel() {
  const [store,setStore] = useState<ForceMemoryStore>(()=>emptyForceMemoryStore())
  const [draft,setDraft] = useState('')
  const [category,setCategory] = useState<ForceMemoryCategory>('principle')
  const [editing,setEditing] = useState<string|null>(null)
  const [editText,setEditText] = useState('')
  const [context,setContext] = useState('')
  const resurfaced = useMemo(()=>resurfaceForceMemories(store,context,4),[store,context])
  const patterns = useMemo(()=>detectForceMemoryPatterns(store,5),[store])

  useEffect(()=>{
    try {
      const raw=localStorage.getItem(KEY)
      if(raw)setStore(parseForceMemoryStore(JSON.parse(raw)))
    } catch { setStore(emptyForceMemoryStore()) }
  },[])

  function persist(next:ForceMemoryStore) {
    setStore(next)
    localStorage.setItem(KEY,JSON.stringify(next))
    window.dispatchEvent(new Event('forma:local-change'))
  }
  function add() {
    const content=draft.trim()
    if(!content)return
    const now=new Date().toISOString()
    persist(addForceMemory(store,{
      id:crypto.randomUUID(),content,category,source:'user_explicit',confidence:1,
      importance:4,createdAt:now,updatedAt:now,status:'active',tags:[],relatedIds:[],
    },now))
    setDraft('')
  }
  function correct(id:string) {
    const previous=store.records.find(item=>item.id===id)
    const content=editText.trim()
    if(!previous||!content)return
    const now=new Date().toISOString()
    persist(correctForceMemory(store,id,{
      ...previous,id:crypto.randomUUID(),content,source:'user_explicit',confidence:1,
      createdAt:now,updatedAt:now,
    },now))
    setEditing(null);setEditText('')
  }
  function remove(id:string) {
    if(!window.confirm('Permanently delete this memory from your FORMA workspace?'))return
    persist(deleteForceMemory(store,id))
  }

  const active=store.records.filter(item=>item.status==='active')
  const history=store.records.filter(item=>item.status==='superseded')
  return <section className="forma-force-memory">
    <header><div className="forma-force-memory-mark"><Brain size={18}/></div><div><span>THE FORCE / PERSONAL MEMORY</span><h3>What the Force carries forward.</h3><p>Inspect what is remembered. Correct it when it changes. Remove what no longer belongs.</p></div></header>
    <form className="forma-force-memory-capture" onSubmit={e=>{e.preventDefault();add()}}>
      <textarea value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Record a principle, ambition, experience or knowledge you want remembered…" rows={3}/>
      <div><select value={category} onChange={e=>setCategory(e.target.value as ForceMemoryCategory)}>{categories.map(item=><option key={item} value={item}>{item[0].toUpperCase()+item.slice(1)}</option>)}</select><button disabled={!draft.trim()}><Plus size={14}/> Remember</button></div>
    </form>
    <section className="forma-force-resurface">
      <div><span>INTELLIGENT RESURFACING</span><h4>What matters to this moment?</h4><p>Describe what you are facing. The Force will bring forward relevant memories and show why they match.</p></div>
      <input value={context} onChange={event=>setContext(event.target.value)} placeholder="e.g. discipline, study, a difficult decision…" aria-label="Current situation for memory resurfacing"/>
      {context.trim() && <div className="forma-force-resurface-results">{resurfaced.length ? resurfaced.map(({memory,reason})=><article key={memory.id}><span>{memory.category} · importance {memory.importance}/5</span><p>{memory.content}</p><small>{reason}</small></article>) : <p className="forma-force-resurface-empty">No clear connection found in your recorded memories. I won't invent one.</p>}</div>}
    </section>
    <section className="forma-force-patterns">
      <div><span>RECURRING THEMES / EVIDENCE</span><h4>What keeps returning?</h4><p>These are themes repeated in separately dated memories, not assumptions about your behaviour.</p></div>
      {patterns.length ? patterns.map(pattern=><article key={pattern.tag}><div><b>{pattern.tag}</b><span>{pattern.confidence==='repeated'?'REPEATED':'EMERGING'}</span></div><p>{pattern.evidence}</p><small>{pattern.firstSeen} — {pattern.lastSeen}</small></article>) : <div className="forma-force-patterns-empty">Not enough separately dated records to identify recurring themes yet. Keep recording meaningful experiences and reflections.</div>}
    </section>
    <div className="forma-force-memory-count">{active.length} active memories <span>·</span> {history.length} corrected versions</div>
    <div className="forma-force-memory-list">{active.length===0?<div className="forma-force-memory-empty">No durable memories recorded yet. The Force will not invent a history for you.</div>:active.map(item=><article key={item.id}>
      {editing===item.id?<><textarea value={editText} onChange={e=>setEditText(e.target.value)} rows={3}/><div className="forma-force-memory-actions"><button onClick={()=>correct(item.id)}><Check size={13}/> Save correction</button><button className="quiet" onClick={()=>setEditing(null)}><X size={13}/> Cancel</button></div></>:<>
        <div className="forma-force-memory-meta"><span>{item.category.replaceAll('_',' ')}</span><span>{item.source==='user_explicit'?'YOUR WORDS':item.source==='conversation'?'CONVERSATION':'WORKSPACE'}</span></div>
        <p>{item.content}</p>
        <div className="forma-force-memory-meta"><span>Confidence {Math.round(item.confidence*100)}%</span><span>Importance {item.importance}/5</span></div>
        <div className="forma-force-memory-actions"><button onClick={()=>{setEditing(item.id);setEditText(item.content)}}><Pencil size={13}/> Correct</button><button className="quiet" onClick={()=>remove(item.id)}><Trash2 size={13}/> Delete</button></div>
      </>}
    </article>)}</div>
    {history.length>0&&<details className="forma-force-memory-history"><summary>Correction history ({history.length})</summary>{history.map(item=><p key={item.id}>{item.content}</p>)}</details>}
  </section>
}
