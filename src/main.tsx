import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import './index.css'
import App from './App.tsx'
import { applyTheme, getTheme } from './lib/preferences'

applyTheme(getTheme())

// Track the on-screen keyboard's height (see --keyboard-inset in index.css).
// Only resizes matter: the keyboard opening or closing. iOS shrinks
// window.innerHeight along with the keyboard, so measure against the layout
// viewport (the root element's clientHeight), which keeps its full height.
const viewport = window.visualViewport
if (viewport) {
  viewport.addEventListener('resize', () => {
    const inset = Math.max(0, document.documentElement.clientHeight - viewport.height)
    document.documentElement.style.setProperty('--keyboard-inset', `${inset}px`)
  })
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      retry: 1,
    },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
)
