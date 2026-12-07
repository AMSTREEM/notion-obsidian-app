import type { KnightfallWorkspace } from './model'
import { SECTORS } from './model'

/** Clearly-labelled demo records for previewing the system before a user adds their own data. */
export const DEMO_WORKSPACE: KnightfallWorkspace = {
  schemaVersion: 1,
  sectors: SECTORS,
  goals: [
    { id: 'goal-strength', title: 'Build a consistent strength practice', sectorId: 'fitness-health', progress: 35, targetDate: '2027-03-31', why: 'Build durable strength and energy.' },
    { id: 'goal-study', title: 'Complete the current learning roadmap', sectorId: 'personal-development', progress: 48, targetDate: '2027-04-30', why: 'Turn learning into usable skill.' },
    { id: 'goal-business', title: 'Ship the first client-ready product', sectorId: 'business-operations', progress: 20, targetDate: '2027-02-28', why: 'Create reliable, useful work.' },
    { id: 'goal-reserve', title: 'Build a three-month cash reserve', sectorId: 'financial-treasury', progress: 15, targetDate: '2027-06-30', why: 'Create financial breathing room.' },
  ],
  projects: [
    { id: 'project-knightfall', title: 'Knightfall Life OS', sectorId: 'business-operations', goalId: 'goal-business', status: 'In Progress', dueDate: '2027-02-15', description: 'Build a calm, dependable personal operating system.' },
    { id: 'project-study', title: 'Semester learning plan', sectorId: 'personal-development', goalId: 'goal-study', status: 'In Progress', dueDate: '2027-04-20', description: 'Organise course work and focused study blocks.' },
    { id: 'project-training', title: 'Strength foundation', sectorId: 'fitness-health', goalId: 'goal-strength', status: 'Not Started', dueDate: '2027-03-01', description: 'Establish a sustainable training rhythm.' },
    { id: 'project-budget', title: 'Monthly money review', sectorId: 'financial-treasury', goalId: 'goal-reserve', status: 'In Progress', dueDate: '2027-01-05', description: 'Understand cash flow and recurring commitments.' },
  ],
  tasks: [
    { id: 'task-plan', title: 'Define the first release scope', sectorId: 'business-operations', projectId: 'project-knightfall', dueDate: '2026-12-08', priority: 'CRITICAL', completed: false, createdAt: '2026-12-06' },
    { id: 'task-notes', title: 'Process the learning notes inbox', sectorId: 'personal-development', projectId: 'project-study', dueDate: '2026-12-08', priority: 'HIGH', completed: false, createdAt: '2026-12-06' },
    { id: 'task-training', title: 'Prepare the next training session', sectorId: 'fitness-health', projectId: 'project-training', dueDate: '2026-12-09', priority: 'MEDIUM', completed: false, createdAt: '2026-12-07' },
    { id: 'task-review', title: 'Review recurring monthly costs', sectorId: 'financial-treasury', projectId: 'project-budget', dueDate: '2026-12-05', priority: 'HIGH', completed: false, createdAt: '2026-12-04' },
    { id: 'task-catchup', title: 'Arrange a family catch-up', sectorId: 'relationships-alliances', dueDate: '2026-12-12', priority: 'MEDIUM', completed: true, createdAt: '2026-12-03' },
  ],
  habits: [
    { id: 'habit-reading', title: 'Read and take one useful note', category: 'Learning', sectorId: 'personal-development', active: true, targetPerWeek: 5 },
    { id: 'habit-movement', title: 'Complete planned movement', category: 'Health', sectorId: 'fitness-health', active: true, targetPerWeek: 4 },
    { id: 'habit-review', title: 'Review the day and plan tomorrow', category: 'Personal', sectorId: 'personal-development', active: true, targetPerWeek: 6 },
    { id: 'habit-expenses', title: 'Record today’s spending', category: 'Finance', sectorId: 'financial-treasury', active: true, targetPerWeek: 7 },
  ],
  habitLogs: [
    ...['2026-12-01','2026-12-02','2026-12-03','2026-12-05','2026-12-06'].map(date => ({ id: 'log-reading-' + date, habitId: 'habit-reading', date, completed: true })),
    ...['2026-12-01','2026-12-03','2026-12-04','2026-12-06'].map(date => ({ id: 'log-movement-' + date, habitId: 'habit-movement', date, completed: true })),
    ...['2026-12-01','2026-12-02','2026-12-03','2026-12-04','2026-12-05','2026-12-06'].map(date => ({ id: 'log-review-' + date, habitId: 'habit-review', date, completed: true })),
    ...['2026-12-01','2026-12-02','2026-12-04','2026-12-05','2026-12-06'].map(date => ({ id: 'log-expenses-' + date, habitId: 'habit-expenses', date, completed: true })),
  ],
  notes: [
    { id: 'note-para', title: 'PARA is a filing system, not a life plan', content: 'Use Projects for outcomes with an end. Areas hold ongoing responsibilities. Resources store useful reference material. Archives keep inactive work out of the way.', type: 'NOTE', tags: ['PARA', 'Second Brain'], sectorId: 'personal-development', createdAt: '2026-12-02', updatedAt: '2026-12-06', distilled: 'Organise by actionability and ongoing responsibility.' },
    { id: 'note-capture', title: 'Reduce capture friction', content: 'A capture system only works when saving an idea takes less effort than keeping it in your head.', type: 'QUOTE', tags: ['Capture', 'Systems'], createdAt: '2026-12-04', updatedAt: '2026-12-04' },
    { id: 'note-resource', title: 'Weekly review reference', content: 'Clear the inbox, review active projects, check each life area, and choose next week’s priorities.', type: 'INBOX', tags: ['Review', 'GTD'], sectorId: 'business-operations', createdAt: '2026-12-07', updatedAt: '2026-12-07' },
    { id: 'note-book', title: 'Atomic Habits — reading notes', content: 'Collect ideas about environment design, cues, and making useful actions easier to repeat.', type: 'BOOK', tags: ['Reading', 'Behaviour'], createdAt: '2026-12-01', updatedAt: '2026-12-03' },
    { id: 'note-link', title: 'Second Brain methodology', content: 'Reference article for the PARA and progressive summarisation workflow.', type: 'LINK', tags: ['Knowledge', 'PARA'], sourceUrl: 'https://fortelabs.com/blog/basboverview/', createdAt: '2026-12-05', updatedAt: '2026-12-05' },
  ],
  journal: [
    { id: 'journal-2026-12-06', date: '2026-12-06', highlight: 'Made progress on the workspace foundation.', lesson: 'A smaller system is easier to maintain.', adjustment: 'Choose the next concrete action before adding another feature.', gratitude: 'Time to learn and build.' },
  ],
  accounts: [
    { id: 'account-cash', name: 'Everyday cash', kind: 'CASH', openingBalance: 18500, currency: 'NGN' },
    { id: 'account-bank', name: 'Main bank', kind: 'BANK', openingBalance: 125000, currency: 'NGN' },
    { id: 'account-card', name: 'Online card', kind: 'CARD', openingBalance: 22000, currency: 'NGN' },
  ],
  transactions: [
    { id: 'tx-income', accountId: 'account-bank', title: 'Project payment', amount: 45000, type: 'INCOME', category: 'Work', date: '2026-12-02' },
    { id: 'tx-food', accountId: 'account-cash', title: 'Groceries', amount: 8500, type: 'EXPENSE', category: 'Food', date: '2026-12-03' },
    { id: 'tx-data', accountId: 'account-bank', title: 'Internet subscription', amount: 12000, type: 'SUBSCRIPTION', category: 'Utilities', date: '2026-12-05', recurring: true },
    { id: 'tx-transport', accountId: 'account-cash', title: 'Transport', amount: 3200, type: 'EXPENSE', category: 'Transport', date: '2026-12-06' },
  ],
}
