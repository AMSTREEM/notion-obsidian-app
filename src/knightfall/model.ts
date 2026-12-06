export const SECTORS = [
  { id: 'personal-development', name: 'Personal Development', modules: ['Habits', 'Routines', 'Goals', 'Journal', 'Books', 'Courses'] },
  { id: 'fitness-health', name: 'Fitness & Health', modules: ['Workouts', 'Nutrition', 'Menus & Recipes', 'Progress Logs'] },
  { id: 'business-operations', name: 'Business & Operations', modules: ['Projects', 'Tasks', 'Marketing', 'Production', 'Admin'] },
  { id: 'financial-treasury', name: 'Financial / Treasury', modules: ['Income', 'Expenses', 'Assets', 'Liabilities', 'Subscriptions'] },
  { id: 'relationships-alliances', name: 'Relationships / Alliances', modules: ['Contacts', 'Meetings & Catch-ups'] },
  { id: 'environment-stronghold', name: 'Environment / Stronghold', modules: ['Home Maintenance', 'Inventory', 'Wardrobe & Looks', 'Plant Tracker', 'Travel Planner'] },
  { id: 'hobbies-off-duty', name: 'Hobbies / Off-Duty', modules: ['Personal Side Projects', 'Wishlists', 'Series & Movies Watchlist'] },
] as const

export type SectorId = typeof SECTORS[number]['id']
export type ProjectStatus = 'Not Started' | 'In Progress' | 'Completed'
export type TaskPriority = 'CRITICAL' | 'HIGH' | 'MEDIUM'
export type NoteType = 'INBOX' | 'NOTE' | 'BOOK' | 'COURSE' | 'LINK' | 'QUOTE' | 'PODCAST' | 'VIDEO' | 'AI_PROMPT'
export type TransactionType = 'INCOME' | 'EXPENSE' | 'SUBSCRIPTION'

export interface Goal { id: string; title: string; sectorId: SectorId; progress: number; targetDate: string; why: string }
export interface Project { id: string; title: string; sectorId: SectorId; goalId?: string; status: ProjectStatus; dueDate: string; description: string }
export interface Task { id: string; title: string; sectorId: SectorId; projectId?: string; goalId?: string; dueDate: string; priority: TaskPriority; completed: boolean; createdAt: string }
export interface Habit { id: string; title: string; category: string; sectorId: SectorId; active: boolean; targetPerWeek: number }
export interface HabitLog { id: string; habitId: string; date: string; completed: boolean; note?: string }
export interface NoteResource { id: string; title: string; content: string; type: NoteType; tags: string[]; sourceUrl?: string; sectorId?: SectorId; createdAt: string; updatedAt: string; distilled?: string }
export interface DailyJournal { id: string; date: string; highlight: string; lesson: string; adjustment: string; gratitude?: string }
export interface Account { id: string; name: string; kind: 'CASH' | 'BANK' | 'CARD'; openingBalance: number; currency: 'NGN' }
export interface Transaction { id: string; accountId: string; title: string; amount: number; type: TransactionType; category: string; date: string; recurring?: boolean }

export interface KnightfallWorkspace {
  schemaVersion: 1
  sectors: typeof SECTORS
  goals: Goal[]
  projects: Project[]
  tasks: Task[]
  habits: Habit[]
  habitLogs: HabitLog[]
  notes: NoteResource[]
  journal: DailyJournal[]
  accounts: Account[]
  transactions: Transaction[]
}

export type TaskWithState = Task & { overdue: boolean }
export function isOverdue(task: Task, today = new Date().toISOString().slice(0, 10)): boolean {
  return !task.completed && task.dueDate < today
}
export function withTaskState(tasks: Task[], today?: string): TaskWithState[] {
  return tasks.map(task => ({ ...task, overdue: isOverdue(task, today) }))
}
function localDateKey(date: Date): string {\n  const year = date.getFullYear()\n  const month = String(date.getMonth() + 1).padStart(2, '0')\n  const day = String(date.getDate()).padStart(2, '0')\n  return \`${'${year}'}-${'${month}'}-${'${day}'}\`\n}\nexport function habitStreak(habitId: string, logs: HabitLog[], from = new Date()): number {
  const completed = new Set(logs.filter(log => log.habitId === habitId && log.completed).map(log => log.date))
  let streak = 0
  const cursor = new Date(from.getFullYear(), from.getMonth(), from.getDate())
  if (!completed.has(localDateKey(cursor))) cursor.setDate(cursor.getDate() - 1)
  while (completed.has(cursor.toISOString().slice(0, 10))) { streak++; cursor.setDate(cursor.getDate() - 1) }
  return streak
}
export function monthlyHabitCompletion(habitId: string, logs: HabitLog[], year: number, month: number): number {
  const days = new Date(year, month + 1, 0).getDate()
  const completed = new Set(logs.filter(log => log.habitId === habitId && log.completed && new Date(log.date + 'T00:00:00').getFullYear() === year && new Date(log.date + 'T00:00:00').getMonth() === month).map(log => log.date))
  return Math.round(completed.size / days * 100)
}
export function financeBalance(account: Account, transactions: Transaction[]): number {
  return transactions.filter(tx => tx.accountId === account.id).reduce((balance, tx) => balance + (tx.type === 'INCOME' ? tx.amount : -tx.amount), account.openingBalance)
}
