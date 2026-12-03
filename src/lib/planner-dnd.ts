export type DatedTask = { id: string; date: string }

/** Return a new task list with only the dragged task moved to the target date. */
export function moveTaskToDate<T extends DatedTask>(tasks: readonly T[], taskId: string, date: string): T[] {
  if (!taskId || !date) return [...tasks]
  return tasks.map(task => task.id === taskId && task.date !== date ? { ...task, date } : task)
}

export type ProjectStage = 'Planning' | 'Active' | 'Paused' | 'Done'
export type StagedProject = { id: string; status: ProjectStage }

/** Move a project between the existing workflow stages without changing other fields. */
export function moveProjectToStatus<T extends StagedProject>(projects: readonly T[], projectId: string, status: ProjectStage): T[] {
  if (!projectId || !status) return [...projects]
  return projects.map(project => project.id === projectId && project.status !== status ? { ...project, status } : project)
}
