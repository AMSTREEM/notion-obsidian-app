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

export function buildKnowledgeGraph(notes: GraphNote[]): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const columns = Math.max(1, Math.ceil(Math.sqrt(notes.length * 1.5)))
  const rows = Math.max(1, Math.ceil(notes.length / columns))
  const nodes = notes.map((note,index) => {
    const column = index % columns
    const row = Math.floor(index / columns)
    const x = columns === 1 ? 50 : 8 + (column / (columns - 1)) * 84
    const y = rows === 1 ? 50 : 10 + (row / (rows - 1)) * 80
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
