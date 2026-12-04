import { describe, expect, it } from 'vitest'
import { moveNoteToSpace, restoreArchivedNote } from './note-archive'

describe('Second Brain archive transitions',()=>{
  it('restores a note to its original PARA space',()=>{
    const archived=moveNoteToSpace({id:'n1',space:'Projects',title:'Launch plan'},'Archive')
    expect(archived).toMatchObject({space:'Archive',archivedFromSpace:'Projects'})
    expect(restoreArchivedNote(archived)).toMatchObject({space:'Projects',archivedFromSpace:undefined})
  })
  it('sends legacy archived notes without an origin back to Inbox',()=>{
    expect(restoreArchivedNote({id:'n2',space:'Archive'})).toMatchObject({space:'Inbox',archivedFromSpace:undefined})
  })
  it('keeps the first origin if an already archived note is archived again',()=>{
    const archived=moveNoteToSpace({id:'n3',space:'Archive',archivedFromSpace:'Areas'},'Archive')
    expect(archived.archivedFromSpace).toBe('Areas')
  })
  it('clears archive origin when a note is moved into a normal space',()=>{
    expect(moveNoteToSpace({id:'n4',space:'Archive',archivedFromSpace:'Resources'},'Areas')).toMatchObject({space:'Areas',archivedFromSpace:undefined})
  })
})
