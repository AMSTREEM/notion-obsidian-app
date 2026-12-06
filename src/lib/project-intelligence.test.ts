import { describe,expect,it } from 'vitest'
import { buildProjectPulse } from './project-intelligence'

describe('buildProjectPulse',()=>{
  it('combines task and milestone progress without inventing progress for empty projects',()=>{
    const pulse=buildProjectPulse({status:'Active',next:'Draft outline',milestones:[{id:'m1',done:true},{id:'m2',done:false}]},[{id:'t1',done:true,date:'2026-12-05'},{id:'t2',done:false,date:'2026-12-08'}],'2026-12-06')
    expect(pulse.taskProgress).toBe(50)
    expect(pulse.milestoneProgress).toBe(50)
    expect(pulse.overallProgress).toBe(50)
    expect(pulse.label).toBe('In motion')
  })
  it('flags overdue open tasks while ignoring completed and undated records',()=>{
    const pulse=buildProjectPulse({status:'Active',next:'Review plan'},[
      {id:'late',done:false,date:'2026-12-01'},
      {id:'done',done:true,date:'2026-12-01'},
      {id:'future',done:false,date:'2026-12-09'},\n      {id:'undated',done:false,date:''},
    ],'2026-12-06')
    expect(pulse.overdueTasks).toBe(1)
    expect(pulse.label).toBe('Needs attention')
  })
  it('does not manufacture a completion percentage when there is no evidence',()=>{
    const pulse=buildProjectPulse({status:'Planning',next:'',milestones:[]},[],'2026-12-06')
    expect(pulse.overallProgress).toBeNull()
    expect(pulse.label).toBe('Ready to define')
  })
  it('keeps explicit paused and completed states authoritative',()=>{
    expect(buildProjectPulse({status:'Paused',next:'Resume'},[],'2026-12-06').label).toBe('Paused')
    expect(buildProjectPulse({status:'Done',next:'Archive'},[],'2026-12-06').label).toBe('Completed')
  })
})
