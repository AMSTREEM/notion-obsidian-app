import { ArrowUpRight, BookOpen, CircleAlert, Compass, Flag, Sparkles, Target } from 'lucide-react'
import { buildPersonalInsights, type PersonalIntelligenceInput } from '../lib/personal-intelligence'

type Props = Omit<PersonalIntelligenceInput,'today'> & { today:string; onNavigate:(page:string)=>void }

const icons = { attention:CircleAlert, deadline:Flag, momentum:Sparkles, direction:Target, learning:BookOpen }

export default function PersonalIntelligence({today,tasks,assignments,projects,goals,habits,studySessions,onNavigate}:Props) {
 const insights=buildPersonalInsights({today,tasks,assignments,projects,goals,habits,studySessions})
 return <section className="forma-personal-intelligence" aria-label="Personal intelligence signals">
  <header className="fpi-heading">
   <div><span className="ref-eyebrow">FORMA INTELLIGENCE / LIVE SIGNALS</span><h2>What deserves your attention.</h2><p>Connections across your real tasks, goals, projects, habits and study plan. Every signal shows the records behind it.</p></div>
   <div className="fpi-count"><b>{String(insights.length).padStart(2,'0')}</b><span>USEFUL SIGNALS</span></div>
  </header>
  {insights.length>0?<div className="fpi-list">{insights.map((insight,index)=>{
   const Icon=icons[insight.kind]
   return <article className={'fpi-card fpi-'+insight.kind} key={insight.id}>
    <div className="fpi-index">{String(index+1).padStart(2,'0')}</div>
    <div className="fpi-icon"><Icon size={17} strokeWidth={1.7}/></div>
    <div className="fpi-copy"><div className="fpi-meta"><span>{insight.kind.toUpperCase()}</span><span>{insight.priority>=90?'NEEDS ATTENTION':insight.priority>=60?'WORTH REVIEWING':'PATTERN TO NOTICE'}</span></div><h3>{insight.title}</h3><p>{insight.message}</p><small><b>WHY THIS APPEARED</b> {insight.evidence}</small></div>
    <button type="button" className="fpi-action" onClick={()=>onNavigate(insight.destination)}>{insight.action}<ArrowUpRight size={14}/></button>
   </article>
  })}</div>:<div className="fpi-clear"><Compass size={19}/><div><b>No urgent signals from the records yet.</b><p>As you use FORMA, this space will surface useful connections and next steps — it will not invent activity or score your life.</p></div></div>}
  <footer className="fpi-foot"><span><Sparkles size={12}/> EXPLAINABLE BY DESIGN</span><span>Based on saved workspace records · Updated with your data</span></footer>
 </section>
}
