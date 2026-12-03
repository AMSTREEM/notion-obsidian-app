export type DatedTask = { id: string; date: string }

/** Return a new task list with only the dragged task moved to the target date. */
export function moveTaskToDate<T extends DatedTask>(tasks: readonly T[], taskId: string, date: string): T[] {
  if (!taskId || !date) return [...tasks]
  return tasks.map(task => task.id === taskId && task.date !== date ? { ...task, date } : task)
}
