import type { Preview } from '@storybook/react'
import '../src/styles.css'
import '../src/styles/motion.css'

const preview: Preview = {
  parameters: { controls: { expanded: true }, layout: 'fullscreen' },
}

export default preview
