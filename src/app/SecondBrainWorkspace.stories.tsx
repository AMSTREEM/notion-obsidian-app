import type { Meta, StoryObj } from '@storybook/react-vite'
import SecondBrainWorkspace from './SecondBrainWorkspace'

const meta:Meta<typeof SecondBrainWorkspace>={title:'FORMA/Workspaces/Second Brain',component:SecondBrainWorkspace,parameters:{layout:'fullscreen'},args:{
 savedViews:[],viewName:'',onViewNameChange:()=>{},onSaveView:()=>{},onDeleteView:()=>{},study:[],
 notes:[{id:'n1',title:'Research note A',body:'A source worth keeping close.',space:'Inbox',updated:'2026-12-04',area:'Learning',topic:'Research',relatedNoteIds:['n2'],processed:false},{id:'n2',title:'Research note B',body:'A connected idea.',space:'Resources',updated:'2026-12-03',area:'Learning',topic:'Research',processed:true},{id:'n3',title:'Project direction',body:'A note connected to active work.',space:'Projects',updated:'2026-12-02',area:'Income & Work',topic:'Planning',projectId:'p1'}],
 resources:[],projects:[{id:'p1',title:'Build a knowledge library',area:'Learning',context:'Personal system',next:'Connect source notes',status:'Active'}],tasks:[{id:'t1',title:'Review source notes',area:'Learning',date:'2026-12-04',done:false,priority:'Normal'}],goals:[{id:'g1',title:'Finish semester',area:'Learning',target:'',done:false}],habits:[{id:'h1',title:'Read daily',area:'Learning',days:['2026-12-04']}],transactions:[{id:'x1',title:'Course materials',kind:'Expense',category:'Education',amount:35000,date:'2026-12-03'}],areas:['Learning','Income & Work'],today:'2026-12-04',
 onCreateNote:()=>{},onUpdateNote:()=>{},onDeleteNote:()=>{},onCreateTask:()=>{},onCreateProject:()=>{},onConnect:()=>{},onCreateResource:()=>{},onArchiveResource:()=>{},onUpdateProject:()=>{},onOpenProject:()=>{}
}}
export default meta
type Story=StoryObj<typeof SecondBrainWorkspace>
export const Overview:Story={}
export const KnowledgeGraph:Story={args:{initialSpace:'All notes',initialView:'Graph'}}
