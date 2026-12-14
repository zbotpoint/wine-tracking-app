import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import './index.css'
import App from './App.tsx'

// Track the on-screen keyboard's height (see --keyboard-inset in index.css).
// Only resizes matter: the keyboard opening or closing.
const viewport = window.visualViewport
if (viewport) {
  viewport.addEventListener('resize', () => {
    const inset = Math.max(0, window.innerHeight - viewport.height)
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
