export type Entry = { id: string; title: string; detail: string; area: string; done: boolean; date: string }
export type Note = { id: string; title: string; body: string; tag: string; date: string }
export type ProjectRecord = { id: string; title: string; client: string; status: 'Planning'|'Active'|'Paused'|'Shipped'; nextAction: string }
