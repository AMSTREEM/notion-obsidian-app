export type GraphNote = {
  id: string
  title: string
  body: string
  space: string
  area?: string
  projectId?: string
  studyId?: string
  relatedNoteIds?: string[]
}
export type GraphNode = { note: GraphNote; x: number; y: number }
export type GraphEdge = { from: GraphNode; to: GraphNode; kind: 'explicit'|'project'|'learning'|'area' }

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
      const kind = explicit ? 'explicit' : sharedProject ? 'project' : sharedLearning ? 'learning' : sharedArea ? 'area' : null
      if (kind) edges.push({ from, to, kind })
    }
  }
  return { nodes, edges }
}
