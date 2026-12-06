import { describe, expect, it } from 'vitest'
import { buildKnowledgeGraph, suggestRelatedKnowledge, type GraphNote } from './knowledge-graph'

const notes: GraphNote[] = [
 {id:'a',title:'A',body:'',space:'Areas',area:'Deen',topic:'Quran',resourceIds:['r1']},
 {id:'b',title:'B',body:'',space:'Areas',area:'Deen',topic:'Quran',resourceIds:['r1']},
 {id:'c',title:'C',body:'',space:'Projects',projectId:'p'},
 {id:'d',title:'D',body:'',space:'Areas',area:'Physique'},
]

describe('knowledge graph relationships', () => {
 it('creates explicit and shared-context edges', () => {
  const graph=buildKnowledgeGraph([{...notes[0],relatedNoteIds:['b']},notes[1]])
  expect(graph.edges[0]?.kind).toBe('explicit')
 })
 it('includes notes across different spaces and does not truncate large workspaces', () => {
  const many = Array.from({length:18},(_,i)=>({...notes[i%notes.length],id:'n'+i,space:i%2?'Inbox':'Areas'}))
  const graph=buildKnowledgeGraph(many)
  expect(graph.nodes).toHaveLength(18)
  expect(graph.nodes.some(node=>node.note.space==='Inbox')).toBe(true)
  expect(graph.nodes.some(node=>node.note.space==='Areas')).toBe(true)
 })
 it('recognises notes connected through the same saved reference', () => {
  const graph=buildKnowledgeGraph([notes[0],notes[1]])
  expect(graph.edges[0]?.kind).toBe('resource')
 })
 it('suggests topic and area links without silently creating them', () => {
  const suggestions=suggestRelatedKnowledge(notes,'a')
  expect(suggestions.map(item=>item.note.id)).toEqual(['b'])
  expect(suggestions[0]?.reason).toBe('same topic')
  expect(notes[0].relatedNoteIds).toBeUndefined()
 })
 it('does not suggest already connected notes', () => {
  expect(suggestRelatedKnowledge([{...notes[0],relatedNoteIds:['b']},notes[1]],'a')).toEqual([])
 })
})
