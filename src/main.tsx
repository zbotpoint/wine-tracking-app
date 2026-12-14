import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import './index.css'
import App from './App.tsx'

// Full-screen panels size themselves to the area above the on-screen keyboard
// and follow it if iOS pans, so the keyboard never leaves part of a panel
// off-screen for the whole page to scroll to.
const viewport = window.visualViewport
if (viewport) {
  const syncVisibleArea = () => {
    const root = document.documentElement.style
    root.setProperty('--visible-height', `${viewport.height}px`)
    root.setProperty('--visible-top', `${viewport.offsetTop}px`)
  }
  syncVisibleArea()
  viewport.addEventListener('resize', syncVisibleArea)
  viewport.addEventListener('scroll', syncVisibleArea)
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
