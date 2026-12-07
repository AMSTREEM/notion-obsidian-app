type GrowthGoal = { id: string; title: string; done: boolean; milestones?: { id: string; title: string; done: boolean }[] }
type GrowthHabit = { id: string; title: string; days: string[]; targetPerWeek?: number }
type GrowthSkill = { id: string; title: string; stage: 'Exploring' | 'Learning' | 'Practising' | 'Applying' }

type Props = {
  goals: GrowthGoal[]
  habits: GrowthHabit[]
  skills: GrowthSkill[]
  tasks: { id: string; goalId?: string; done: boolean }[]
  projects: { id: string; goalId?: string; status: string }[]
  today: string
}

function mondayOf(date: Date) {
  const day = date.getDay()
  const offset = day === 0 ? -6 : 1 - day
  const monday = new Date(date)
  monday.setDate(date.getDate() + offset)
  monday.setHours(0, 0, 0, 0)
  return monday
}

export default function GrowthOSOverview({ goals, habits, skills, tasks, projects, today }: Props) {
  const monday = mondayOf(new Date(today + 'T12:00:00'))
  const weekDates = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday)
    date.setDate(monday.getDate() + index)
    return date.toISOString().slice(0, 10)
  })
  const checkIns = habits.reduce((sum, habit) => sum + habit.days.filter(day => weekDates.includes(day) && day <= today).length, 0)
  const openGoals = goals.filter(goal => !goal.done)
  const activeSkills = skills.filter(skill => skill.stage !== 'Applying')
  const linkedTaskCount = tasks.filter(task => task.goalId && openGoals.some(goal => goal.id === task.goalId)).length
  const linkedProjectCount = projects.filter(project => project.goalId && openGoals.some(goal => goal.id === project.goalId) && project.status !== 'Done').length

  return (
    <section className="kn-growth-overview" aria-label="Growth overview">
      <div className="kn-growth-overview-head">
        <div><span className="ref-eyebrow">GROWTH OS / LIVE SNAPSHOT</span><h2>Direction, practice, capability.</h2></div>
        <p>Progress is evidence of actions taken—not a score of your worth.</p>
      </div>
      <div className="kn-growth-overview-grid">
        <article className="kn-growth-stat">
          <span>OPEN GOALS</span><strong>{openGoals.length.toString().padStart(2, '0')}</strong>
          <small>{goals.filter(goal => goal.done).length} completed · {linkedTaskCount} linked tasks · {linkedProjectCount} active projects</small>
        </article>
        <article className="kn-growth-stat">
          <span>THIS WEEK</span><strong>{checkIns.toString().padStart(2, '0')}</strong>
          <small>Habit check-ins recorded since Monday across {habits.length} practices</small>
        </article>
        <article className="kn-growth-stat">
          <span>CAPABILITY</span><strong>{activeSkills.length.toString().padStart(2, '0')}</strong>
          <small>{skills.filter(skill => skill.stage === 'Applying').length} skills at application stage · {skills.length} tracked</small>
        </article>
      </div>
    </section>
  )
}
