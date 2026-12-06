import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import App from './App'
import { AppProvider } from './store'
import './styles.css'

// ?still turns motion off (used for static screenshots in review); ?s=<screen> jumps to a screen.
const STILL = new URLSearchParams(location.search).has('still')
if (STILL) document.documentElement.classList.add('still')
// ?bare renders just the 390×844 device at the top-left, for pixel comparison with Figma.
if (new URLSearchParams(location.search).has('bare')) document.documentElement.classList.add('bare')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user" transition={STILL ? { duration: 0 } : undefined}>
      <AppProvider>
        <App />
      </AppProvider>
    </MotionConfig>
  </StrictMode>,
)
