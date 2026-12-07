const todayKey=()=>new Date().toISOString().slice(0,10)

export type ArchivableNote = { space:string; archivedFromSpace?:string; archivedAt?:string }

/** Move a note between PARA spaces while retaining its origin when archived. */
export function moveNoteToSpace<T extends ArchivableNote>(note:T,nextSpace:string,archivedAt=todayKey()):T {
  return {
    ...note,
    space:nextSpace,
    archivedFromSpace:nextSpace==='Archive'
      ? (note.space==='Archive'?note.archivedFromSpace:note.space)
      : undefined,
    archivedAt:nextSpace==='Archive'?(note.space==='Archive'?note.archivedAt:archivedAt):undefined
  } as T
}

/** Restore an archived note to its previous space; older records return to Inbox. */
export function restoreArchivedNote<T extends ArchivableNote>(note:T):T {
  const previous=note.archivedFromSpace
  return {
    ...note,
    space:previous&&previous!=='Archive'?previous:'Inbox',
    archivedFromSpace:undefined,
    archivedAt:undefined
  } as T
}
