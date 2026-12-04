import type { Meta, StoryObj } from '@storybook/react-vite'
import ProjectSpace from './ProjectSpace'

const meta:Meta<typeof ProjectSpace>={title:'FORMA/Workspaces/Project detail',component:ProjectSpace,parameters:{layout:'fullscreen'},args:{
 areas:['Learning','Income & Work','Personal Growth','Health & Energy'],
 active:true,
 project:{id:'project-1',title:'Build the knowledge library',area:'Learning',context:'Create a connected personal knowledge system for research, learning and long-term projects.',next:'Map the reference material into a clear structure',status:'Active',milestones:[{id:'m1',title:'Review source material',done:true},{id:'m2',title:'Design the knowledge structure',done:false},{id:'m3',title:'Connect notes and projects',done:false}]},
 notes:[{id:'n1',title:'Knowledge architecture',body:'A short note about how the library should connect to projects, areas and learning.',updated:'Dec 4, 2026',space:'Projects'},{id:'n2',title:'Reference inventory',body:'Collected reference material and useful sources.',updated:'Dec 3, 2026',space:'Projects'}],
 onClose:()=>{},onUpdate:()=>{},onToggleMilestone:()=>{},onAddMilestone:()=>{},onAddNote:()=>{},onOpenNote:()=>{},
}}
export default meta
type Story=StoryObj<typeof ProjectSpace>
export const ActiveProject:Story={}
