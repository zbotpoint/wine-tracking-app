const LAST_CURRENCY_KEY = 'wineLog.lastCurrency'
const DEFAULT_CURRENCY_KEY = 'wineLog.defaultCurrency'
const THEME_KEY = 'wineLog.theme'

// The currency a new tasting starts in: the one chosen in Preferences, else
// whichever was used last, else CAD.
export function getStartingCurrency(): string {
  return getDefaultCurrency() ?? localStorage.getItem(LAST_CURRENCY_KEY) ?? 'CAD'
}

export function getDefaultCurrency(): string | null {
  return localStorage.getItem(DEFAULT_CURRENCY_KEY)
}

// null clears it, falling back to the last-used currency.
export function setDefaultCurrency(currency: string | null) {
  if (currency) localStorage.setItem(DEFAULT_CURRENCY_KEY, currency)
  else localStorage.removeItem(DEFAULT_CURRENCY_KEY)
}

const RATING_SCALE_KEY = 'wineLog.ratingScale'

// How the Log shows a tasting's rating: the score with ten grapes, or the
// score alone.
export type RatingScale = 'grapes' | 'number'

export function getRatingScale(): RatingScale {
  return localStorage.getItem(RATING_SCALE_KEY) === 'number' ? 'number' : 'grapes'
}

export function setRatingScale(scale: RatingScale) {
  localStorage.setItem(RATING_SCALE_KEY, scale)
}

export type Theme = 'dark' | 'light'

export function getTheme(): Theme {
  return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark'
}

export function setTheme(theme: Theme) {
  localStorage.setItem(THEME_KEY, theme)
  applyTheme(theme)
}

// The dark class also drives Tailwind's dark: variant; light switches the
// colour tokens in index.css. Runs at startup (main.tsx) and on change.
export function applyTheme(theme: Theme) {
  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  root.classList.toggle('light', theme === 'light')
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', theme === 'dark' ? '#0B0B0C' : '#FAFAF9')
}

export function rememberCurrency(currency: string | null) {
  if (currency) localStorage.setItem(LAST_CURRENCY_KEY, currency)
}

// Local date, not UTC: logging at 11 pm must not land on tomorrow. en-CA
// formats as YYYY-MM-DD.
export function todayISO(): string {
  return new Intl.DateTimeFormat('en-CA').format(new Date())
}
