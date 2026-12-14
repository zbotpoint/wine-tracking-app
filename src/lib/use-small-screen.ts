import { useSyncExternalStore } from 'react'

// Below Tailwind's `sm` breakpoint, pickers open full screen so the on-screen
// keyboard can't push a floating list around.
const SMALL_SCREEN_QUERY = '(max-width: 639px)'

function subscribe(onChange: () => void) {
  const query = window.matchMedia(SMALL_SCREEN_QUERY)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

export function useIsSmallScreen() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(SMALL_SCREEN_QUERY).matches)
}
