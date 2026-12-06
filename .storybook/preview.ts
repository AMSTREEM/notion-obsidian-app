import React from 'react'
import type { Preview } from '@storybook/react'
import '../src/styles.css'
import '../src/styles/motion.css'
import '../src/styles/command-centre.css'
import '../src/styles/daily-briefing.css'
import '../src/styles/memory-resurfacing.css'
import '../src/styles/focus-room.css'
import '../src/styles/finance-budgets.css'
import '../src/styles/project-space.css'
import '../src/styles/project-space-living.css'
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
import '../src/styles/forma-identity.css'
import '../src/styles/forma-structural.css'
import '../src/styles/forma-layout-system.css'
import '../src/styles/today-layout.css'
import '../src/styles/forma-workspace-refinements.css'
import '../src/styles/forma-visual-system.css'


const preview: Preview = {
  parameters: { controls: { expanded: true }, layout: 'fullscreen' },
  globalTypes: {
    theme: {
      name: 'FORMA theme',
      description: 'Switch the material palette used by the workspace stories',
      defaultValue: 'dark-knight',
      toolbar: { icon: 'paintbrush', items: [
        { value: 'dark-knight', title: 'Dark Knight' },
        { value: 'onyx', title: 'Onyx' },
        { value: 'burgundy', title: 'Burgundy' },
        { value: 'amethyst', title: 'Amethyst' },
        { value: 'black-burgundy', title: 'Black & Burgundy' },
        { value: 'black-cyan', title: 'Black & Cyan' },
        { value: 'porcelain', title: 'Porcelain' },
        { value: 'sandstone', title: 'Sandstone / Alabaster' },
        { value: 'slate', title: 'Slate / Steel Sky' },
      ] },
    },
  },
  decorators: [(Story, context) => React.createElement('div', { className: 'forma-v3', 'data-theme': context.globals.theme, style: { width: '100vw', maxWidth: '100vw', minWidth: 0, minHeight: '100vh', display: 'block', boxSizing: 'border-box' } }, React.createElement('div', { className: 'v3-main' }, React.createElement('main', { className: 'v3-content' }, React.createElement(Story))))],
}

export default preview
