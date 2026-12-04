import type { Meta, StoryObj } from '@storybook/react-vite'
import ProjectBoard from './ProjectBoard'

const meta:Meta<typeof ProjectBoard>={title:'FORMA/Workspaces/Project board',component:ProjectBoard,parameters:{layout:'fullscreen'},render:(args)=><div className="ref-workroom"><ProjectBoard {...args}/></div>,args:{
 projects:[{id:'p1',title:'Build the knowledge library',area:'Learning',context:'Personal system',next:'Define the next deliverable',status:'Planning',milestones:[{id:'m1',title:'Map source material',done:true},{id:'m2',title:'Build the connected structure',done:false}]},{id:'p2',title:'Launch a new project',area:'Income & Work',context:'Studio',next:'Prepare first release',status:'Active',milestones:[{id:'m3',title:'Prepare scope',done:true}]},{id:'p3',title:'Read and review',area:'Personal Growth',context:'Learning',next:'Return to the reading list',status:'Paused',milestones:[]},{id:'p4',title:'Complete onboarding',area:'Relationships',context:'Personal',next:'Archive finished setup',status:'Done',milestones:[]}],
 goals:[],tasks:[{id:'t1',title:'Collect source material',done:false,projectId:'p1'},{id:'t2',title:'Draft first outline',done:true,projectId:'p1'},{id:'t3',title:'Prepare launch checklist',done:false,projectId:'p2'}],onToggleTask:()=>{},
 milestoneDrafts:{},onDraftChange:()=>{},onAddMilestone:()=>{},onToggleMilestone:()=>{},onRemoveMilestone:()=>{},onStatusChange:()=>{},onOpen:()=>{},onRemove:()=>{},onMove:()=>{}
}}
export default meta
type Story=StoryObj<typeof ProjectBoard>
export const FourStages:Story={}
