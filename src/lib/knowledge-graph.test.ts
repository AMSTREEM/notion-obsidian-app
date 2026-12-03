import { describe, expect, it } from 'vitest'
import { buildKnowledgeGraph, type GraphNote } from './knowledge-graph'

const note = (id:string, patch:Partial<GraphNote> = {}):GraphNote => ({
  id, title:id, body:'', space:'Inbox', ...patch
})

describe('buildKnowledgeGraph', () => {
  it('creates a visible edge for an explicit note connection in either direction', () => {
    const graph = buildKnowledgeGraph([note('a',{relatedNoteIds:['b']}),note('b')])
    expect(graph.edges).toHaveLength(1)
    expect(graph.edges[0].kind).toBe('explicit')
  })
  it('connects notes that share a project, learning thread or life area', () => {
    const graph = buildKnowledgeGraph([
      note('a',{projectId:'p1'}),
      note('b',{projectId:'p1',studyId:'s1'}),
      note('c',{studyId:'s1'}),
      note('d',{area:'Health'}),
      note('e',{area:'Health'})
    ])
    expect(graph.edges.map(edge=>edge.kind)).toEqual(['project','learning','area'])
  })
  it('uses the strongest relationship once when notes share multiple contexts', () => {
    const graph = buildKnowledgeGraph([note('a',{projectId:'p1',area:'Health'}),note('b',{projectId:'p1',area:'Health'})])
    expect(graph.edges).toHaveLength(1)
    expect(graph.edges[0].kind).toBe('project')
  })
  it('limits visible nodes and leaves unrelated notes unconnected', () => {
    const graph = buildKnowledgeGraph([note('a'),note('b'),note('c')],2)
    expect(graph.nodes).toHaveLength(2)
    expect(graph.edges).toHaveLength(0)
    expect(graph.nodes[0]).toMatchObject({x:15,y:25})
  })
})
