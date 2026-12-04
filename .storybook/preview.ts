import type { Preview } from '@storybook/react'
import '../src/styles.css'
import '../src/styles/motion.css'
import '../src/styles/command-centre.css'
import '../src/styles/daily-briefing.css'
import '../src/styles/memory-resurfacing.css'
import '../src/styles/focus-room.css'
import '../src/styles/finance-budgets.css'
import '../src/styles/project-space.css'
import '../src/styles/reference-led-system.css'
import '../src/styles/reference-systems.css'
import '../src/styles/home-dashboard.css'
import '../src/styles/second-brain-workspace.css'
import '../src/styles/student-workspace.css'
import '../src/styles/finance-workspace.css'
import '../src/styles/life-workspace.css'
import '../src/styles/planner-workspace.css'
import '../src/styles/growth-workspace.css'
import '../src/styles/insights-workspace.css'
import '../src/styles/travel-cycles.css'


const preview: Preview = {
  parameters: { controls: { expanded: true }, layout: 'fullscreen' },
}

export default preview
