import type { Meta, StoryObj } from '@storybook/react-vite'
import ProjectSpace from './ProjectSpace'

const meta:Meta<typeof ProjectSpace>={title:'FORMA/Workspaces/Project detail',component:ProjectSpace,parameters:{layout:'fullscreen'},args:{
 areas:['Learning','Income & Work','Personal Growth','Health & Energy'],
 active:true,
 project:{id:'project-1',title:'Build the knowledge library',area:'Learning',context:'Create a connected personal knowledge system for research, learning and long-term projects.',next:'Map the reference material into a clear structure',status:'Active',goalId:'g1',resourceIds:['r1'],milestones:[{id:'m1',title:'Review source material',done:true},{id:'m2',title:'Design the knowledge structure',done:false},{id:'m3',title:'Connect notes and projects',done:false}]},
 tasks:[{id:'t1',title:'Map the current knowledge sources',date:'2026-12-05',done:true,priority:'High',projectId:'project-1'},{id:'t2',title:'Draft the first topic structure',date:'2026-12-09',done:false,priority:'Normal',projectId:'project-1'}],
 resources:[{id:'r1',title:'Building a Second Brain',url:'https://example.com/book',kind:'Book',note:'Reference for knowledge capture and organisation.',saved:'2026-12-03'},{id:'r2',title:'Knowledge graph design notes',url:'https://example.com/graph',kind:'Article',note:'A useful design reference.',saved:'2026-12-04'}],
 goals:[{id:'g1',title:'Build a reliable personal knowledge system',area:'Learning',done:false}],today:'2026-12-06',
 notes:[{id:'n1',title:'Knowledge architecture',body:'A short note about how the library should connect to projects, areas and learning.',updated:'Dec 4, 2026',space:'Projects'},{id:'n2',title:'Reference inventory',body:'Collected reference material and useful sources.',updated:'Dec 3, 2026',space:'Projects'}],
 onClose:()=>{},onUpdate:()=>{},onToggleMilestone:()=>{},onAddMilestone:()=>{},onAddNote:()=>{},onOpenNote:()=>{},
}}
export default meta
type Story=StoryObj<typeof ProjectSpace>
export const ActiveProject:Story={}
