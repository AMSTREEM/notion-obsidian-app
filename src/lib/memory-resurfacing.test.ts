import { describe, expect, it } from 'vitest'
import { selectResurfacedMemories, type MemoryNote } from './memory-resurfacing'

const note=(id:string,patch:Partial<MemoryNote>={}):MemoryNote=>({id,title:id,body:'',updated:'2026-11-01',space:'Inbox',...patch})

describe('selectResurfacedMemories',()=>{
  it('prioritises older notes connected to active projects',()=>{
    const results=selectResurfacedMemories('2026-12-03',[note('old',{projectId:'p1'}),note('unlinked',{updated:'2026-10-01'})],[{id:'p1',title:'Atlas',status:'Active'}],[],[],[])
    expect(results[0].note.id).toBe('old')
    expect(results[0].reasons[0]).toBe('Supports Atlas')
  })
  it('resurfaces notes linked to ongoing learning and current life areas',()=>{
    const results=selectResurfacedMemories('2026-12-03',[note('study',{studyId:'s1'}),note('area',{area:'Health'})],[],[{id:'s1',title:'Biology',status:'Learning'}],[{area:'Health',done:false}],[])
    expect(results.map(item=>item.note.id)).toEqual(['study','area'])
  })
  it('does not resurface recent notes or old completed-context notes automatically',()=>{
    const results=selectResurfacedMemories('2026-12-03',[note('recent',{updated:'2026-12-01',area:'Health'}),note('inactive',{projectId:'p1'})],[{id:'p1',title:'Archived',status:'Done'}],[],[],[])
    expect(results).toHaveLength(0)
  })
  it('resurfaces older unlinked ideas after two weeks and respects the limit',()=>{
    const results=selectResurfacedMemories('2026-12-03',[note('a',{updated:'2026-10-01'}),note('b',{updated:'2026-10-10'}),note('c',{updated:'2026-10-20'})],[],[],[],[],2)
    expect(results).toHaveLength(2)
    expect(results.every(item=>item.reasons[0]==='An older idea worth revisiting')).toBe(true)
  })
})
