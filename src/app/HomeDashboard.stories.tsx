import type { Meta, StoryObj } from '@storybook/react-vite'
import HomeDashboard from './HomeDashboard'

const meta:Meta<typeof HomeDashboard>={title:'FORMA/Workspaces/Home dashboard',component:HomeDashboard,parameters:{layout:'fullscreen'},args:{
 today:'2026-12-04',areas:['Deen & Reflection','Health & Energy','Learning','Income & Work','Relationships','Personal Growth'],
 tasks:[{id:'t1',title:'Complete research outline',area:'Learning',date:'2026-12-04',done:false,priority:'High'},{id:'t2',title:'Review weekly priorities',area:'Personal Growth',date:'2026-12-05',done:false,priority:'Normal'},{id:'t3',title:'Read for 20 minutes',area:'Deen & Reflection',date:'2026-12-04',done:true,priority:'Low'}],
 goals:[{id:'g1',title:'Finish semester strongly',area:'Learning',target:'',done:false}],
 habits:[{id:'h1',title:'Daily reading',area:'Deen & Reflection',days:['2026-12-04']},{id:'h2',title:'Training session',area:'Health & Energy',days:[]}],
 notes:[{id:'n1',title:'Research source to review',body:'',space:'Inbox',updated:'2026-12-04',area:'Learning',processed:false}],
 projects:[{id:'p1',title:'Personal OS redesign',area:'Income & Work',context:'FORMA',next:'Review the workspace system',status:'Active'}],
 assignments:[{id:'a1',title:'History essay',course:'History',kind:'Assignment',dueDate:'2026-12-06',status:'Upcoming'}],
 courses:[{id:'c1',name:'History',code:'HIS101'}],classes:[{id:'cl1',courseId:'c1',day:'Friday',start:'09:00',end:'10:00',room:'A1',kind:'Lecture'}],studySessions:[{id:'ss1',courseId:'c1',date:'2026-12-04',start:'11:00',end:'12:00',topic:'Research block',done:true}],
 onNavigate:()=>{},onToggleTask:()=>{},onToggleHabit:()=>{},onCapture:()=>{}
}}
export default meta
type Story=StoryObj<typeof HomeDashboard>
export const DailyDesk:Story={}
