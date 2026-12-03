import React from 'react'
import ReactDOM from 'react-dom/client'
import CloudApp from './app/CloudApp'
import './styles.css'
import './styles/command-centre.css'
import './styles/daily-briefing.css'
import './styles/memory-resurfacing.css'
import './styles/focus-room.css'
import './styles/finance-budgets.css'
import './styles/project-space.css'
import './styles/motion.css'
import './styles/reference-led-system.css'
import './styles/reference-systems.css'
import './styles/home-dashboard.css'
import './styles/second-brain-workspace.css'
import './styles/student-workspace.css'
import './styles/finance-workspace.css'
import './styles/travel-cycles.css'
import './lib/scroll-reveal'
import './lib/interaction-layer'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><CloudApp /></React.StrictMode>,
)
