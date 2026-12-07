import { useEffect, useMemo, useState } from 'react'
import { SECTORS, type SectorId, type TaskPriority, type NoteType, type TransactionType, type KnightfallWorkspace } from '../knightfall'
import { createBlankWorkspace, exportWorkspace, loadWorkspace, resetWorkspace, saveWorkspace } from '../knightfall'
import '../styles/knightfall-shell.css'
import CommandBridge from '../components/knightfall/CommandBridge'
import FocusChamber from '../components/knightfall/FocusChamber'
import SecondBrainVault from '../components/knightfall/SecondBrainVault'
import LifeExecution from '../components/knightfall/LifeExecution'
import OperationalModules from '../components/knightfall/OperationalModules'

type CaptureKind = 'TASK'|'INTEL'|'TXN'|'GOAL'
const today = () => new Date().toISOString().slice(0,10)
const uid = () => crypto.randomUUID()
const groups = [
 {title:'COMMAND',items:['Command Bridge','Intel Inbox','Weekly Schedule','Tactical Debrief']},
 {title:'LIFE EXECUTION',items:['Tasks','Projects','Goals','Habit Matrix','Treasury']},
 {title:'SECOND BRAIN',items:['Notes','Resources & Links','Books & Courses','AI Prompts','Resonance','Archive']},
]
const quick:[string,CaptureKind|'CHAMBER'|'BOOK'][]=[['+ TASK','TASK'],['+ INTEL','INTEL'],['+ GOAL','GOAL'],['+ TXN','TXN'],['+ BOOK','BOOK'],['CHAMBER','CHAMBER']]
export default function KnightfallShell({onSignOut}:{onSignOut:()=>void}) {
 const [workspace,setWorkspace]=useState<KnightfallWorkspace>(()=>loadWorkspace())
 const [view,setView]=useState('Command Bridge'),[sector,setSector]=useState<SectorId|null>(null)
 const [drawer,setDrawer]=useState(false),[capture,setCapture]=useState<CaptureKind|null>(null),[toast,setToast]=useState('')
 const [task,setTask]=useState({title:'',sectorId:SECTORS[0].id as SectorId,priority:'MEDIUM' as TaskPriority,dueDate:today()})
 const [note,setNote]=useState({title:'',type:'INBOX' as NoteType,url:'',content:'',sectorId:'' as string})
 const [txn,setTxn]=useState({title:'',amount:'',type:'EXPENSE' as TransactionType,category:'General',accountId:''})
 const [goalTitle,setGoalTitle]=useState('')
 useEffect(()=>{saveWorkspace(workspace)},[workspace])
 useEffect(()=>{
  const key=(e:KeyboardEvent)=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setCapture('TASK')}if(e.key==='Escape'){setCapture(null);setDrawer(false)}}
  window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)
 },[])
 useEffect(()=>{if(!toast)return;const id=window.setTimeout(()=>setToast(''),2600);return()=>window.clearTimeout(id)},[toast])
 const inboxCount=workspace.notes.filter(n=>n.type==='INBOX').length
 const sectorCounts=useMemo(()=>Object.fromEntries(SECTORS.map(s=>[s.id,{tasks:workspace.tasks.filter(t=>t.sectorId===s.id&&!t.completed).length,projects:workspace.projects.filter(p=>p.sectorId===s.id&&p.status!=='Completed').length}])),[workspace])
 const openCapture=(kind:CaptureKind)=>{setCapture(kind);setDrawer(false)}
 const navigate=(item:string,sectorId?:SectorId)=>{setView(item);setSector(sectorId??null);setDrawer(false)}
 const saveTask=()=>{if(!task.title.trim())return;setWorkspace(w=>({...w,tasks:[{id:uid(),title:task.title.trim(),sectorId:task.sectorId,priority:task.priority,dueDate:task.dueDate,completed:false,createdAt:today()},...w.tasks]}));setTask(v=>({...v,title:''}));setCapture(null);setToast('DIRECTIVE SAVED')}
 const saveNote=()=>{if(!note.title.trim())return;setWorkspace(w=>({...w,notes:[{id:uid(),title:note.title.trim(),content:note.content,type:note.type,tags:[],sourceUrl:note.url||undefined,sectorId:(note.sectorId||undefined) as SectorId|undefined,createdAt:today(),updatedAt:today()},...w.notes]}));setNote(v=>({...v,title:'',content:'',url:''}));setCapture(null);setToast('INTEL SECURED')}
 const saveTxn=()=>{const amount=Number(txn.amount);if(!txn.title.trim()||!Number.isFinite(amount)||amount<=0||!txn.accountId)return;setWorkspace(w=>({...w,transactions:[{id:uid(),accountId:txn.accountId,title:txn.title.trim(),amount,type:txn.type,category:txn.category,date:today()},...w.transactions]}));setTxn(v=>({...v,title:'',amount:''}));setCapture(null);setToast('TRANSACTION LOGGED')}
 const createGoal=()=>{if(!goalTitle.trim())return;setWorkspace(w=>({...w,goals:[{id:uid(),title:goalTitle.trim(),sectorId:task.sectorId,progress:0,targetDate:today(),why:''},...w.goals]}));setGoalTitle('');setCapture(null);setToast('GOAL CREATED')}
 const exportData=()=>{const blob=new Blob([exportWorkspace(workspace)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='knightfall-workspace.json';a.click();URL.revokeObjectURL(url);setToast('WORKSPACE EXPORTED')}
 const reset=()=>{if(!window.confirm('Reset Knightfall to its demonstration workspace? This replaces this browser’s Knightfall data.'))return;setWorkspace(resetWorkspace());setToast('DEMO WORKSPACE RESTORED')}
 const clearDemoData=()=>{if(!window.confirm('Clear all Knightfall records and start with an empty workspace? This cannot be undone. The blank workspace will sync to your account.'))return;setWorkspace(createBlankWorkspace());setToast('WORKSPACE CLEARED — READY FOR YOUR DATA')}
 const navButton=(item:string,count?:number,sectorId?:SectorId)=><button key={item} className={'kf-nav-item'+(view===item&&sector===sectorId?' active':'')} onClick={()=>navigate(item,sectorId)}><span>{item}</span>{count!==undefined&&<b className="kf-number">{count}</b>}</button>
 const sectorLabel=(id:SectorId)=>SECTORS.find(s=>s.id===id)?.name||id
 return <div className="knightfall-root kf-shell">
  <aside className={'kf-rail'+(drawer?' open':'')}>
   <div className="kf-brand"><div><b>KNIGHTFALL <i>// OS</i></b><span><em/> SYSTEM ONLINE</span></div><button className="kf-mobile-close" onClick={()=>setDrawer(false)} aria-label="Close navigation">×</button></div>
   <div className="kf-rail-tools"><button onClick={exportData}>EXPORT JSON ↗</button><button onClick={reset}>RESET DEMO</button><button className="kf-clear-demo" onClick={clearDemoData}>CLEAR DEMO DATA · START BLANK</button></div>
   <div className="kf-quick-grid">{quick.map(([label,kind])=><button key={label} onClick={()=>kind==='CHAMBER'?navigate('Focus Chamber'):kind==='BOOK'?(setNote(v=>({...v,type:'BOOK'})),openCapture('INTEL')):openCapture(kind as CaptureKind)}>{label}</button>)}</div>
   {groups.map(group=><section className="kf-nav-group" key={group.title}><h3>{group.title}</h3>{group.items.map(item=>navButton(item,item==='Intel Inbox'?inboxCount:undefined))}</section>)}
   <section className="kf-nav-group"><h3>LIFE SECTORS</h3>{SECTORS.map((s,i)=><button key={s.id} className={'kf-nav-item kf-sector-link'+(sector===s.id?' active':'')} onClick={()=>navigate(s.name,s.id)}><span><small>{String(i+1).padStart(2,'0')}</small>{s.name}</span><b className="kf-number">{sectorCounts[s.id].tasks+sectorCounts[s.id].projects}</b></button>)}</section>
   <div className="kf-rail-foot"><span>KNIGHTFALL / FOUNDATION 02</span><button onClick={onSignOut}>SIGN OUT ↗</button></div>
  </aside>
  {drawer&&<button className="kf-scrim" aria-label="Close navigation" onClick={()=>setDrawer(false)}/>}
  <div className="kf-main"><header className="kf-topbar"><button className="kf-menu" onClick={()=>setDrawer(true)} aria-label="Open navigation">☰</button><div><span>KNIGHTFALL <i>//</i> {sector?sectorLabel(sector):view.toUpperCase()}</span><small>PERSONAL OPERATING SYSTEM</small></div><button className="kf-cmd" onClick={()=>openCapture('TASK')}>⌘ K <span>RAPID CAPTURE</span></button></header>
   <main className="kf-content"><div className="kf-page-head"><div><span className="kf-eyebrow">{sector?'SECTOR // '+sector.toUpperCase():'COMMAND INTERFACE'}</span><h1>{sector?sectorLabel(sector):view}</h1><p>One workspace. Clear priorities. Knowledge connected to action.</p></div><div className="kf-date kf-number">{today()}</div></div>
    {view==='Command Bridge'&&!sector?<CommandBridge workspace={workspace} setWorkspace={setWorkspace} navigate={navigate}/>:view==='Focus Chamber'?null:['Intel Inbox','Notes','Resources & Links','Books & Courses','AI Prompts','Resonance','Archive'].includes(view)?<SecondBrainVault workspace={workspace} setWorkspace={setWorkspace} view={view}/> :['Habit Matrix','Tasks','Projects','Goals','Weekly Schedule'].includes(view)?<LifeExecution view={view} workspace={workspace} setWorkspace={setWorkspace} sector={sector}/>:sector||view==='Treasury'||view==='Tactical Debrief'?<OperationalModules view={view} workspace={workspace} setWorkspace={setWorkspace} sector={sector}/>:<section className="kf-panel kf-placeholder"><span className="kf-eyebrow">STEP 06 // OPERATIONAL MODULES</span><h2>{sector?sectorLabel(sector):view}</h2><p>This module is scheduled for the final operational phase. Your workspace data remains available across the system.</p><div className="kf-placeholder-meta"><span>{sector?sectorCounts[sector].tasks+' OPEN TASKS':''}</span><span>{sector?sectorCounts[sector].projects+' ACTIVE PROJECTS':''}</span></div></section>}
   </main><nav className="kf-mobile-actions"><button onClick={()=>openCapture('TASK')}>+ TASK</button><button onClick={()=>openCapture('INTEL')}>+ INTEL</button><button onClick={()=>navigate('Command Bridge')}>HOME</button><button onClick={()=>openCapture('TXN')}>+ TXN</button></nav>
  </div>
  {view==='Focus Chamber'&&<FocusChamber workspace={workspace} setWorkspace={setWorkspace}/>}
  {capture&&<div className="kf-modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setCapture(null)}}><section className="kf-modal" role="dialog" aria-modal="true" aria-labelledby="kf-modal-title"><header><div><span className="kf-eyebrow">RAPID COMMS // NEW ENTRY</span><h2 id="kf-modal-title">Capture directive</h2></div><button onClick={()=>setCapture(null)} aria-label="Close">×</button></header><div className="kf-capture-tabs">{(['TASK','INTEL','TXN'] as CaptureKind[]).map(k=><button className={capture===k?'active':''} key={k} onClick={()=>setCapture(k)}>{k==='TASK'?'TASK':k==='INTEL'?'RESOURCE / INTEL':'TRANSACTION'}</button>)}</div>
   {(capture==='TASK'||capture==='GOAL')&&<div className="kf-form"><label>Title<input autoFocus value={capture==='GOAL'?goalTitle:task.title} onChange={e=>capture==='GOAL'?setGoalTitle(e.target.value):setTask(v=>({...v,title:e.target.value}))} placeholder={capture==='GOAL'?'What outcome do you want?':'What needs to be done?'}/></label>{capture==='TASK'&&<><div className="kf-form-grid"><label>Sector<select value={task.sectorId} onChange={e=>setTask(v=>({...v,sectorId:e.target.value as SectorId}))}>{SECTORS.map(s=><option value={s.id} key={s.id}>{s.name}</option>)}</select></label><label>Priority<select value={task.priority} onChange={e=>setTask(v=>({...v,priority:e.target.value as TaskPriority}))}>{(['CRITICAL','HIGH','MEDIUM'] as TaskPriority[]).map(x=><option key={x}>{x}</option>)}</select></label></div><label>Due date<input type="date" value={task.dueDate} onChange={e=>setTask(v=>({...v,dueDate:e.target.value}))}/></label><button className="kf-submit" onClick={saveTask}>SAVE DIRECTIVE ↗</button></>}{capture==='GOAL'&&<><label>Sector<select value={task.sectorId} onChange={e=>setTask(v=>({...v,sectorId:e.target.value as SectorId}))}>{SECTORS.map(s=><option value={s.id} key={s.id}>{s.name}</option>)}</select></label><button className="kf-submit" onClick={createGoal}>CREATE GOAL ↗</button></>}</div>}
   {capture==='INTEL'&&<div className="kf-form"><label>Title<input autoFocus value={note.title} onChange={e=>setNote(v=>({...v,title:e.target.value}))} placeholder="Name this resource"/></label><label>Type<select value={note.type} onChange={e=>setNote(v=>({...v,type:e.target.value as NoteType}))}>{(['INBOX','NOTE','BOOK','COURSE','LINK','QUOTE','PODCAST','VIDEO','AI_PROMPT'] as NoteType[]).map(x=><option key={x}>{x}</option>)}</select></label><label>Source URL<input value={note.url} onChange={e=>setNote(v=>({...v,url:e.target.value}))} placeholder="https://"/></label><label>Content<textarea rows={4} value={note.content} onChange={e=>setNote(v=>({...v,content:e.target.value}))} placeholder="Capture the idea, insight or reference…"/></label><label>Sector<select value={note.sectorId} onChange={e=>setNote(v=>({...v,sectorId:e.target.value}))}><option value="">Unassigned / Resources</option>{SECTORS.map(s=><option value={s.id} key={s.id}>{s.name}</option>)}</select></label><button className="kf-submit kf-submit-cyan" onClick={saveNote}>SECURE INTEL ↗</button></div>}
   {capture==='TXN'&&<div className="kf-form"><label>Title<input autoFocus value={txn.title} onChange={e=>setTxn(v=>({...v,title:e.target.value}))} placeholder="Transaction description"/></label><div className="kf-form-grid"><label>Amount (NGN)<input type="number" min="0.01" step="0.01" value={txn.amount} onChange={e=>setTxn(v=>({...v,amount:e.target.value}))}/></label><label>Type<select value={txn.type} onChange={e=>setTxn(v=>({...v,type:e.target.value as TransactionType}))}>{(['INCOME','EXPENSE','SUBSCRIPTION'] as TransactionType[]).map(x=><option key={x}>{x}</option>)}</select></label></div><div className="kf-form-grid"><label>Category<input value={txn.category} onChange={e=>setTxn(v=>({...v,category:e.target.value}))}/></label><label>Account<select value={txn.accountId} onChange={e=>setTxn(v=>({...v,accountId:e.target.value}))}><option value="">Select account</option>{workspace.accounts.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select></label></div><button className="kf-submit" onClick={saveTxn}>LOG TRANSACTION ↗</button></div>}
  </section></div>}
  {toast&&<div className="kf-toast" role="status">{toast}</div>}
 </div>
}
