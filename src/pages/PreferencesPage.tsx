import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { LogOut, Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EditableText } from '@/components/editable-text'
import { GrapeRow } from '@/components/wine-bits'
import { useUserId } from '@/lib/auth'
import { CURRENCIES } from '@/lib/labels'
import {
  getDefaultCurrency,
  getRatingScale,
  getTheme,
  setDefaultCurrency,
  setRatingScale,
  setTheme,
  type RatingScale,
  type Theme,
} from '@/lib/preferences'
import { profilesQuery } from '@/lib/queries/lookups'
import { supabase } from '@/lib/supabase'
import { cn } from '@/lib/utils'

function optionClass(selected: boolean) {
  return cn(
    'flex h-9 items-center gap-2 rounded-[0.5rem] px-3 text-sm font-medium transition-colors',
    selected
      ? 'wine-accent text-primary-foreground'
      : 'text-muted-foreground hover:bg-accent hover:text-foreground',
  )
}

function Setting({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="space-y-3 border-t pt-5">
      <div className="space-y-1">
        <h2 className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
          {title}
        </h2>
        {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
      </div>
      {children}
    </section>
  )
}

// Dark/light as a switch: sun and moon on the track, the thumb covering the
// one not in use.
function ThemeSwitch({ theme, onChange }: { theme: Theme; onChange: (theme: Theme) => void }) {
  const dark = theme === 'dark'
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      onClick={() => onChange(dark ? 'light' : 'dark')}
      className="relative flex h-9 w-17 shrink-0 items-center justify-between rounded-full bg-secondary px-2.5 text-muted-foreground transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <Sun className="size-4" aria-hidden />
      <Moon className="size-4" aria-hidden />
      <span
        aria-hidden
        className={cn(
          'wine-accent absolute top-1 left-1 flex size-7 items-center justify-center rounded-full text-primary-foreground transition-transform duration-200',
          dark && 'translate-x-8',
        )}
      >
        {dark ? <Moon className="size-4" /> : <Sun className="size-4" />}
      </span>
    </button>
  )
}

export function PreferencesPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const userId = useUserId()
  const { data: profiles = [] } = useQuery(profilesQuery)
  const savedName = profiles.find((p) => p.id === userId)?.display_name ?? ''

  const [theme, setThemeState] = useState<Theme>(getTheme)
  const [currency, setCurrencyState] = useState<string | null>(getDefaultCurrency)
  const [ratingScale, setRatingScaleState] = useState<RatingScale>(getRatingScale)
  // null until edited, so the field shows the saved name once it loads.
  const [nameDraft, setNameDraft] = useState<string | null>(null)

  function chooseTheme(next: Theme) {
    setTheme(next)
    setThemeState(next)
  }

  function chooseCurrency(next: string | null) {
    setDefaultCurrency(next)
    setCurrencyState(next)
  }

  function chooseRatingScale(next: RatingScale) {
    setRatingScale(next)
    setRatingScaleState(next)
  }

  async function saveName() {
    const name = (nameDraft ?? savedName).trim()
    setNameDraft(null)
    if (!name || name === savedName || !userId) return
    const { error } = await supabase.from('profiles').update({ display_name: name }).eq('id', userId)
    if (error) {
      toast.error(error.message)
      return
    }
    await queryClient.invalidateQueries({ queryKey: ['profiles'] })
    await queryClient.invalidateQueries({ queryKey: ['tastings'] })
    toast.success('Display name updated.')
  }

  async function signOut() {
    await supabase.auth.signOut()
    navigate('/login')
  }

  return (
    <div className="space-y-8">
      <h1 className="text-4xl font-bold tracking-[-0.04em]">Preferences</h1>

      <div className="space-y-8">
        <Setting title="Display name" hint="How others see you on your tastings.">
          <EditableText
            id="display-name"
            label="Display name"
            placeholder="Your name"
            value={nameDraft ?? savedName}
            onChange={setNameDraft}
            onBlur={saveName}
          />
        </Setting>

        <Setting title="Appearance">
          <div className="flex items-center justify-between gap-4">
            <span className="text-base">{theme === 'dark' ? 'Dark' : 'Light'}</span>
            <ThemeSwitch theme={theme} onChange={chooseTheme} />
          </div>
        </Setting>

        <Setting title="Rating scale" hint="How ratings show on the Log.">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={ratingScale === 'grapes'}
              className={optionClass(ratingScale === 'grapes')}
              onClick={() => chooseRatingScale('grapes')}
            >
              Score and grapes
            </button>
            <button
              type="button"
              aria-pressed={ratingScale === 'number'}
              className={optionClass(ratingScale === 'number')}
              onClick={() => chooseRatingScale('number')}
            >
              Score only
            </button>
          </div>
          <p className="flex items-center gap-3.5" aria-hidden>
            <span className="text-[40px] leading-none font-light tracking-[-0.04em] tabular-nums">
              7
            </span>
            {ratingScale === 'grapes' && <GrapeRow rating={7} />}
          </p>
        </Setting>

        <Setting
          title="Default currency"
          hint="New tastings start in this currency. Last used picks up whatever you chose last time."
        >
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={currency === null}
              className={optionClass(currency === null)}
              onClick={() => chooseCurrency(null)}
            >
              Last used
            </button>
            {CURRENCIES.map((code) => (
              <button
                key={code}
                type="button"
                aria-pressed={currency === code}
                className={optionClass(currency === code)}
                onClick={() => chooseCurrency(code)}
              >
                {code}
              </button>
            ))}
          </div>
        </Setting>
      </div>

      <Button
        variant="ghost"
        className="h-12 w-full rounded-none border-0 border-t border-border text-base text-destructive hover:text-destructive"
        onClick={signOut}
      >
        <LogOut className="size-4" />
        Sign out
      </Button>
    </div>
  )
}
