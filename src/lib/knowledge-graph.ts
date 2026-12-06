export type GraphNote = {
  id: string
  title: string
  body: string
  space: string
  area?: string
  projectId?: string
  studyId?: string
  topic?: string
  resourceIds?: string[]
  relatedNoteIds?: string[]
}
export type GraphNode = { note: GraphNote; x: number; y: number }
export type GraphEdge = { from: GraphNode; to: GraphNode; kind: 'explicit'|'project'|'learning'|'area'|'topic'|'resource' }

const positions: ReadonlyArray<readonly [number,number]> = [
  [15,25],[50,13],[85,25],[88,66],[68,87],[32,87],
  [12,65],[29,48],[71,48],[50,32],[50,72],[31,68]
]

export function buildKnowledgeGraph(notes: GraphNote[], limit = 12): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const nodes = notes.slice(0, Math.max(0, limit)).map((note,index) => {
    const [x,y] = positions[index % positions.length]
    return { note, x, y }
  })
  const edges: GraphEdge[] = []
  for (let index = 0; index < nodes.length; index += 1) {
    const from = nodes[index]
    for (const to of nodes.slice(index + 1)) {
      const explicit = Boolean(from.note.relatedNoteIds?.includes(to.note.id) || to.note.relatedNoteIds?.includes(from.note.id))
      const sharedProject = Boolean(from.note.projectId && from.note.projectId === to.note.projectId)
      const sharedLearning = Boolean(from.note.studyId && from.note.studyId === to.note.studyId)
      const sharedArea = Boolean(from.note.area && from.note.area === to.note.area)
      const sharedResource = Boolean((from.note.resourceIds ?? []).some(id => (to.note.resourceIds ?? []).includes(id)))
      const sharedTopic = Boolean(from.note.topic && to.note.topic && from.note.topic.trim().toLocaleLowerCase() === to.note.topic.trim().toLocaleLowerCase())
      const kind = explicit ? 'explicit' : sharedProject ? 'project' : sharedLearning ? 'learning' : sharedResource ? 'resource' : sharedTopic ? 'topic' : sharedArea ? 'area' : null
      if (kind) edges.push({ from, to, kind })
    }
  }
  return { nodes, edges }
}


export type KnowledgeSuggestion = { note: GraphNote; reason: 'same topic'|'same project'|'same course'|'same life area' }

export function suggestRelatedKnowledge(notes: GraphNote[], selectedId: string, limit = 5): KnowledgeSuggestion[] {
  const selected = notes.find(note => note.id === selectedId)
  if (!selected) return []
  const existing = new Set(selected.relatedNoteIds ?? [])
  const ranked = notes.filter(note => note.id !== selectedId && !existing.has(note.id)).flatMap(note => {
    const reason: KnowledgeSuggestion['reason'] | null =
      selected.topic && note.topic && selected.topic.trim().toLocaleLowerCase() === note.topic.trim().toLocaleLowerCase() ? 'same topic' :
      selected.projectId && note.projectId === selected.projectId ? 'same project' :
      selected.studyId && note.studyId === selected.studyId ? 'same course' :
      selected.area && note.area === selected.area ? 'same life area' : null
    return reason ? [{ note, reason, rank: reason === 'same topic' ? 4 : reason === 'same project' ? 3 : reason === 'same course' ? 2 : 1 }] : []
  })
  return ranked.sort((a,b) => b.rank-a.rank || b.note.id.localeCompare(a.note.id)).slice(0, Math.max(0,limit)).map(({note,reason})=>({note,reason}))
}
