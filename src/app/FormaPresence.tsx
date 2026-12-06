import { useEffect, useRef, useState } from 'react'
import { addForceMemory, emptyForceMemoryStore, parseForceMemoryStore, type ForceMemoryCategory } from '../lib/force-memory'
import { Activity, Check, Command, LoaderCircle, Mic, MicOff, Send, ShieldCheck, Sparkles, Volume2, VolumeX, X } from 'lucide-react'
import '../styles/forma-presence.css'
import ForceMemoryPanel from './ForceMemoryPanel'

type Course = { id:string; name:string; code:string; lecturer:string; credits:string; colour:string }
type Action = { type:string; title:string; details:Record<string,unknown>; requiresConfirmation:boolean }
type Evidence = {label:string;value:string;source:string}
type Message = { role:'user'|'assistant'; content:string; evidence?:Evidence[] }
type MemorySuggestion = { content:string; category:ForceMemoryCategory; confidence:number; importance:number; tags:string[]; sourceRef:string }
type SpeechResultEvent = { results:ArrayLike<ArrayLike<{transcript:string}>> }
type SpeechRecognizer = { lang:string; interimResults:boolean; onresult:((event:SpeechResultEvent)=>void)|null; onerror:((event:{error:string})=>void)|null; onend:(()=>void)|null; start:()=>void; stop:()=>void }
type SpeechWindow = Window & { SpeechRecognition?:new()=>SpeechRecognizer; webkitSpeechRecognition?:new()=>SpeechRecognizer }
type Props = {
  accessToken:string
  open:boolean
  onOpenChange:(open:boolean)=>void
  courses:Course[]
  onCreateTask:(draft:{title:string;area:string;date:string;priority:'Low'|'Normal'|'High'})=>void
  onAddCourse:(draft:{name:string;code:string;lecturer:string;credits:string;colour:string})=>boolean
  onAddStudySession:(draft:{courseId:string;date:string;start:string;end:string;topic:string})=>boolean
  onAddClass:(draft:{courseId:string;day:string;start:string;end:string;room:string;kind:'Lecture'|'Tutorial'|'Lab'|'Other'})=>boolean
  onAddAssignment:(draft:{title:string;course:string;kind:'Assignment'|'Exam';dueDate:string;dueTime:string;details:string;priority:'Low'|'Normal'|'High'})=>boolean
  onCreateGoal:(draft:{title:string;area:string;target:string})=>boolean
  onCreateProject:(draft:{title:string;area:string;context:string;next:string;status:'Planning'|'Active'|'Paused'|'Done'})=>boolean
}
function text(value:unknown){return typeof value==='string'?value.trim():''}
function actionSummary(action:Action){
 const d=action.details||{},parts:string[]=[]
 const add=(label:string,value:unknown)=>{const v=text(value);if(v)parts.push(label+': '+v)}
 add('Date',d.date||d.dueDate);add('Time',d.start&&d.end?text(d.start)+'–'+text(d.end):d.dueTime)
 add('Course',d.course||d.name);add('Day',d.day);add('Area',d.area);add('Target',d.target);add('Next step',d.next);add('Type',d.kind)
 return parts.join(' · ')
}
export default function FormaPresence({accessToken,open,onOpenChange,courses,onCreateTask,onAddCourse,onAddStudySession,onAddClass,onAddAssignment,onCreateGoal,onCreateProject}:Props){
 const [input,setInput]=useState('')
 const [messages,setMessages]=useState<Message[]>([{role:'assistant',content:'Welcome, Amstreem. I’m Presence — your workspace intelligence. I can examine the information currently connected to FORMA, help you think clearly, and prepare supported changes for your approval. Tell me what is on your mind.'}])
 const [pending,setPending]=useState<Action[]>([])
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 const [view,setView]=useState<'presence'|'memory'>('presence')
 const [memorySuggestions,setMemorySuggestions]=useState<MemorySuggestion[]>([])
 const [listening,setListening]=useState(false)
 const [voiceReplies,setVoiceReplies]=useState(false)
 const recognitionRef=useRef<SpeechRecognizer|null>(null)
 useEffect(()=>()=>{recognitionRef.current?.stop();if('speechSynthesis' in window)window.speechSynthesis.cancel()},[])
 function toggleListening(){
  if(listening){recognitionRef.current?.stop();setListening(false);return}
  const speechWindow=window as SpeechWindow
  const Speech=speechWindow.SpeechRecognition||speechWindow.webkitSpeechRecognition
  if(!Speech){setError('Voice input is not supported in this browser. Try a Chromium-based browser with microphone access.');return}
  try{
   const recognition=new Speech();recognition.lang='en-NG';recognition.interimResults=false
   recognition.onresult=event=>{const transcript=event.results[0]?.[0]?.transcript?.trim();if(transcript)setInput(transcript)}
   recognition.onerror=event=>{setListening(false);setError(event.error==='not-allowed'?'Microphone permission was denied. Allow microphone access in your browser settings.':'Voice input stopped: '+event.error)}
   recognition.onend=()=>setListening(false)
   recognitionRef.current=recognition;setError('');setListening(true);recognition.start()
  }catch{setListening(false);setError('Could not start voice input. Check microphone access and try again.')}
 }
 function speakReply(reply:string){
  if(!voiceReplies||!('speechSynthesis' in window))return
  window.speechSynthesis.cancel()
  const utterance=new SpeechSynthesisUtterance(reply);utterance.lang='en-NG';utterance.rate=.96;utterance.pitch=.88
  window.speechSynthesis.speak(utterance)
 }
 async function send(){
  const prompt=input.trim()
  if(!prompt||busy)return
  const next=[...messages,{role:'user' as const,content:prompt}]
  setMessages(next);setInput('');setError('');setBusy(true)
  try{
   const endpoint=import.meta.env.VITE_SUPABASE_URL
   if(!endpoint)throw new Error('FORMA cloud endpoint is not configured.')
   const response=await fetch(endpoint.replace(/\/$/,'')+'/functions/v1/forma-assistant',{
    method:'POST',headers:{'Content-Type':'application/json',apikey:import.meta.env.VITE_SUPABASE_ANON_KEY,Authorization:'Bearer '+accessToken},
    body:JSON.stringify({message:prompt,history:next.slice(-10),forceMemory:(()=>{try{const raw=localStorage.getItem('forma.force.memory');return raw?parseForceMemoryStore(JSON.parse(raw)):emptyForceMemoryStore()}catch{return emptyForceMemoryStore()}})()})
   })
   const result=await response.json()
   if(!response.ok)throw new Error(result.error||'FORMA could not respond.')
   const grounded=Array.isArray(result.evidence)?result.evidence.filter((item:unknown)=>item&&typeof item==='object'&&typeof (item as Evidence).label==='string'&&typeof (item as Evidence).value==='string'&&typeof (item as Evidence).source==='string').slice(0,8) as Evidence[]:[]
   const reply=result.reply||'I could not form a reliable answer.'
   setMessages(v=>[...v,{role:'assistant',content:reply,evidence:grounded}])
   speakReply(reply)
   if(Array.isArray(result.actions)&&result.actions.length)setPending(v=>[...v,...result.actions])
   if(Array.isArray(result.memorySuggestions)&&result.memorySuggestions.length)setMemorySuggestions(v=>[...v,...result.memorySuggestions.filter((item:unknown)=>item&&typeof item==='object'&&typeof (item as MemorySuggestion).content==='string'&&typeof (item as MemorySuggestion).category==='string')])
  }catch(e){setError(e instanceof Error?e.message:'Something went wrong. Try again.')}
  finally{setBusy(false)}
 }
 function approveMemory(item:MemorySuggestion){
  try{
   const raw=localStorage.getItem('forma.force.memory')
   const store=raw?parseForceMemoryStore(JSON.parse(raw)):emptyForceMemoryStore()
   const now=new Date().toISOString()
   const next=addForceMemory(store,{
    id:crypto.randomUUID(),content:item.content,category:item.category,source:'conversation',
    sourceRef:item.sourceRef,confidence:item.confidence,importance:Math.max(1,Math.min(5,Math.round(item.importance))) as 1|2|3|4|5,
    createdAt:now,updatedAt:now,status:'active',tags:item.tags||[],relatedIds:[],
   },now)
   localStorage.setItem('forma.force.memory',JSON.stringify(next))
   window.dispatchEvent(new Event('forma:local-change'))
   setMemorySuggestions(v=>v.filter(x=>x!==item))
   setMessages(v=>[...v,{role:'assistant',content:'I will carry this forward. The memory has been added to your private workspace.'}])
  }catch{setError('I could not save that memory. Your existing records have been left untouched.')}
 }
 function execute(action:Action){
  const d=action.details||{}
  if(action.type==='create_task'){
   const title=text(d.title)||action.title,date=text(d.date)
   if(!title||!/^\d{4}-\d{2}-\d{2}$/.test(date)){setError('This task needs a clear title and date. Ask me to clarify it first.');return}
   const area=text(d.area)||'Intellect',priority=text(d.priority)
   onCreateTask({title,area,date,priority:priority==='High'||priority==='Low'?priority:'Normal'})
  }else if(action.type==='add_course'){
   const name=text(d.name)||text(d.title)||action.title
   if(!name){setError('The course name is missing.');return}
   if(!onAddCourse({name,code:text(d.code),lecturer:text(d.lecturer),credits:text(d.credits),colour:'#b85c3b'})){setError('That course already exists in your register.');return}
  }else if(action.type==='schedule_study_session'){
   const courseName=text(d.course)||text(d.courseName),course=courses.find(c=>c.id===text(d.courseId)||c.name.toLowerCase()===courseName.toLowerCase()||c.code.toLowerCase()===courseName.toLowerCase())
   const date=text(d.date),start=text(d.start),end=text(d.end),topic=text(d.topic)||text(d.title)
   if(!course||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(start)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(end)||end<=start||!topic){setError('The study session needs an existing course, a date, valid start/end times and a topic.');return}
   if(!onAddStudySession({courseId:course.id,date,start,end,topic})){setError('That time overlaps another study session or a class in your timetable. Choose another time.');return}
  }else if(action.type==='add_class'){
   const courseName=text(d.course)||text(d.courseName),course=courses.find(c=>c.id===text(d.courseId)||c.name.toLowerCase()===courseName.toLowerCase()||c.code.toLowerCase()===courseName.toLowerCase())
   const day=text(d.day),start=text(d.start),end=text(d.end),room=text(d.room),kind=text(d.kind)
   if(!course||!['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].includes(day)||!/^([01]\\d|2[0-3]):[0-5]\\d$/.test(start)||!/^([01]\\d|2[0-3]):[0-5]\\d$/.test(end)||end<=start||!['Lecture','Tutorial','Lab','Other'].includes(kind)){setError('A timetable entry needs an existing course, weekday, valid start/end times and class type.');return}
   if(!onAddClass({courseId:course.id,day,start,end,room,kind:kind as 'Lecture'|'Tutorial'|'Lab'|'Other'})){setError('That class overlaps another timetable entry.');return}
  }else if(action.type==='add_assignment'){
   const title=text(d.title)||action.title,dueDate=text(d.dueDate),course=text(d.course),kind=text(d.kind),dueTime=text(d.dueTime),details=text(d.details),priority=text(d.priority)
   if(!title||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(dueDate)||!['Assignment','Exam'].includes(kind)){setError('An assessment needs a title, due date and type.');return}
   if(course&&!courses.some(c=>c.name.toLowerCase()===course.toLowerCase()||c.code.toLowerCase()===course.toLowerCase())){setError('That course is not in your semester register yet. Add the course first.');return}
   if(!onAddAssignment({title,course,kind:kind as 'Assignment'|'Exam',dueDate,dueTime,details,priority:priority==='High'||priority==='Low'?priority:'Normal'})){setError('That assessment already exists.');return}
  }else if(action.type==='create_goal'){
   const title=text(d.title)||action.title,area=text(d.area)||'Character',target=text(d.target)
   if(!title||!target){setError('A goal needs a clear title and a measurable target.');return}
   if(!onCreateGoal({title,area,target})){setError('A goal with that title already exists.');return}
  }else if(action.type==='create_project'){
   const title=text(d.title)||action.title,area=text(d.area)||'Agency',context=text(d.context),next=text(d.next),status=text(d.status)
   if(!title||!next){setError('A project needs a title and a clear next step.');return}
   if(!onCreateProject({title,area,context,next,status:status==='Active'||status==='Paused'||status==='Done'?status:'Planning'})){setError('A project with that title already exists.');return}
  }else{setError('That action is not enabled yet. I can still help you plan it.');return}
  setPending(v=>v.filter(x=>x!==action));setError('')
  setMessages(v=>[...v,{role:'assistant',content:'Added to your FORMA workspace. Your normal cloud sync will now save the change.'}])
 }
 if(!open)return <button className="forma-presence-launch" onClick={()=>onOpenChange(true)} aria-label="Open FORMA Presence"><Sparkles size={19}/><span>Presence</span><kbd>⌘ J</kbd></button>
 return <div className="forma-presence-layer">
  <button className="forma-presence-backdrop" aria-label="Close Presence" onClick={()=>onOpenChange(false)}/>
  <section className="forma-presence-panel" role="dialog" aria-modal="true" aria-label="FORMA Presence">
   <header className="forma-presence-header"><div className="forma-presence-mark"><Sparkles size={18}/></div><div><span>FORMA / PERSONAL INTELLIGENCE</span><h2>Presence</h2><small><i/> Workspace-aware · Online</small></div><button onClick={()=>onOpenChange(false)} aria-label="Close"><X size={19}/></button></header>
   <div className="forma-presence-context"><ShieldCheck size={15}/><span>Private workspace context is used to answer your request. Changes require your approval.</span></div>
   <nav className="forma-presence-tabs" aria-label="Force sections"><button className={view==='presence'?'active':''} onClick={()=>setView('presence')}>The Force</button><button className={view==='memory'?'active':''} onClick={()=>setView('memory')}>Memory</button></nav>
   {view==='presence'&&<div className="forma-force-stage" aria-label="The Force is present and ready"><div className="forma-force-orbit orbit-one"/><div className="forma-force-orbit orbit-two"/><div className="forma-force-aura"/><div className="forma-force-core"><span/></div><div className="forma-force-stage-copy"><span>THE FORCE</span><strong>Presence within.</strong><small>{busy?'PROCESSING YOUR REQUEST':'READY WHEN YOU ARE'}</small></div><div className="forma-force-stage-line"/></div>}
   {view==='presence'?<><div className="forma-presence-messages">{messages.map((m,i)=><article key={i} className={'forma-presence-message '+m.role}><span>{m.role==='assistant'?'FORMA':'YOU'}</span><p>{m.content}</p>{m.evidence?.length?<div className="forma-presence-evidence"><span>WORKSPACE EVIDENCE</span>{m.evidence.map((item,j)=><div key={j}><b>{item.label}</b><strong>{item.value}</strong><small>{item.source}</small></div>)}</div>:null}</article>)}{busy&&<div className="forma-presence-thinking"><LoaderCircle size={16}/> Thinking across your workspace…</div>}</div>
   {memorySuggestions.length>0&&<section className="forma-presence-actions forma-memory-suggestions"><div className="forma-presence-actions-title"><span>MEMORY / SUGGESTED</span><small>Nothing is saved without your approval</small></div>{memorySuggestions.map((item,i)=><article className="forma-presence-action" key={i}><div><b>{item.category.replaceAll('_',' ')}</b><p className="forma-presence-action-summary">{item.content}</p><small>Confidence {Math.round(item.confidence*100)}% · Importance {item.importance}/5</small></div><button onClick={()=>approveMemory(item)}><Check size={14}/> Remember</button><button className="dismiss" onClick={()=>setMemorySuggestions(v=>v.filter(x=>x!==item))}>Dismiss</button></article>)}</section>}
   {pending.length>0&&<div className="forma-presence-actions"><div className="forma-presence-actions-title"><span>PROPOSED ACTIONS</span><small>Review before saving</small></div>{pending.map((a,i)=><article className="forma-presence-action" key={i}><div><b>{a.title}</b><small>{a.type.replaceAll('_',' ')}</small>{actionSummary(a)&&<p className="forma-presence-action-summary">{actionSummary(a)}</p>}</div><button onClick={()=>execute(a)}><Check size={14}/> Approve &amp; save</button><button className="dismiss" onClick={()=>setPending(v=>v.filter(x=>x!==a))}>Dismiss</button></article>)}</div>}
   {error&&<div className="forma-presence-error" role="alert">{error}</div>}
   <form className="forma-presence-composer" onSubmit={e=>{e.preventDefault();void send()}}><textarea value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();void send()}}} placeholder={listening?"Listening… speak your command":"Ask for advice or give FORMA a command…"} rows={2}/><div className="forma-presence-voice-controls"><button type="button" className={listening?"voice-active":""} onClick={toggleListening} aria-label={listening?"Stop listening":"Start voice input"} title={listening?"Stop listening":"Speak to the Force"}>{listening?<MicOff size={17}/>:<Mic size={17}/>}</button><button type="button" className={voiceReplies?"voice-active":""} onClick={()=>{setVoiceReplies(v=>!v);if(voiceReplies&&"speechSynthesis" in window)window.speechSynthesis.cancel()}} aria-label={voiceReplies?"Turn spoken replies off":"Turn spoken replies on"} title={voiceReplies?"Spoken replies on":"Spoken replies off"}>{voiceReplies?<Volume2 size={17}/>:<VolumeX size={17}/>}</button><button type="submit" disabled={busy||!input.trim()} aria-label="Send message">{busy?<LoaderCircle size={17}/>:<Send size={17}/>}</button></div><small><Command size={11}/> Enter to send · Shift + Enter for a new line · Mic to dictate</small></form>
   </>:<ForceMemoryPanel/>}
   <footer className="forma-presence-footer"><span><Activity size={13}/> POWER UNDER CONTROL</span><span>AI can be wrong. Review important advice.</span></footer>
  </section>
 </div>
}
