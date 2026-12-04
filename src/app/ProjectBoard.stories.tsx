import type { Meta, StoryObj } from '@storybook/react-vite'
import ProjectBoard from './ProjectBoard'

const meta:Meta<typeof ProjectBoard>={title:'FORMA/Workspaces/Project board',component:ProjectBoard,parameters:{layout:'fullscreen'},render:(args)=>{
 const completed=args.projects.filter(p=>p.status==='Done').length
 const milestonesDone=args.projects.reduce((sum,p)=>sum+(p.milestones||[]).filter(m=>m.done).length,0)
 const milestonesLeft=args.projects.reduce((sum,p)=>sum+(p.milestones||[]).filter(m=>!m.done).length,0)
 const active=args.projects.filter(p=>p.status==='Active').length
 const paused=args.projects.filter(p=>p.status==='Paused').length
 const percent=args.projects.length?Math.round(completed/args.projects.length*100):0
 return <div className="ref-workroom">
  <section className="ref-work-banner"><div><span className="ref-eyebrow">PROJECT STUDIO / MAKE THINGS HAPPEN</span><h2>Ideas into<br/><em>finished work.</em></h2><p>Keep projects moving with clear ownership, status and a visible next action.</p></div><div className="ref-work-count"><b>{String(active).padStart(2,'0')}</b><span>ACTIVE<br/>PROJECTS</span></div></section>
  <section className="workroom-pulse"><div className="workroom-pulse-head"><span className="ref-eyebrow">PROJECT MOMENTUM / LIVE OVERVIEW</span><b>{percent}%</b><small>OF PROJECTS COMPLETED</small></div><div className="workroom-pulse-track"><i style={{width:percent+'%'}}/></div><div className="workroom-pulse-stats"><div><b>{String(active).padStart(2,'0')}</b><span>IN MOTION</span></div><div><b>{String(milestonesDone).padStart(2,'0')}</b><span>MILESTONES DONE</span></div><div><b>{String(milestonesLeft).padStart(2,'0')}</b><span>STILL AHEAD</span></div><div><b>{String(paused).padStart(2,'0')}</b><span>ON HOLD</span></div></div></section>
  <ProjectBoard {...args}/>
 </div>
},args:{
 projects:[{id:'p1',title:'Build the knowledge library',area:'Learning',context:'Personal system',next:'Define the next deliverable',status:'Planning',milestones:[{id:'m1',title:'Map source material',done:true},{id:'m2',title:'Build the connected structure',done:false}]},{id:'p2',title:'Launch a new project',area:'Income & Work',context:'Studio',next:'Prepare first release',status:'Active',milestones:[{id:'m3',title:'Prepare scope',done:true}]},{id:'p3',title:'Read and review',area:'Personal Growth',context:'Learning',next:'Return to the reading list',status:'Paused',milestones:[]},{id:'p4',title:'Complete onboarding',area:'Relationships',context:'Personal',next:'Archive finished setup',status:'Done',milestones:[]}],
 goals:[],tasks:[{id:'t1',title:'Collect source material',done:false,projectId:'p1'},{id:'t2',title:'Draft first outline',done:true,projectId:'p1'},{id:'t3',title:'Prepare launch checklist',done:false,projectId:'p2'}],onToggleTask:()=>{},
 milestoneDrafts:{},onDraftChange:()=>{},onAddMilestone:()=>{},onToggleMilestone:()=>{},onRemoveMilestone:()=>{},onStatusChange:()=>{},onOpen:()=>{},onRemove:()=>{},onMove:()=>{}
}}
export default meta
type Story=StoryObj<typeof ProjectBoard>
export const FourStages:Story={}
