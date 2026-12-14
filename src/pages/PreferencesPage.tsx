import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CURRENCIES } from '@/lib/labels'
import {
  getDefaultCurrency,
  getTheme,
  setDefaultCurrency,
  setTheme,
  type Theme,
} from '@/lib/preferences'
import { supabase } from '@/lib/supabase'
import { cn } from '@/lib/utils'

function optionClass(selected: boolean) {
  return cn(
    'flex h-9 items-center rounded-[0.5rem] px-3 text-sm font-medium transition-colors',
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
      <div className="flex flex-wrap gap-2">{children}</div>
    </section>
  )
}

export function PreferencesPage() {
  const navigate = useNavigate()
  const [theme, setThemeState] = useState<Theme>(getTheme)
  const [currency, setCurrencyState] = useState<string | null>(getDefaultCurrency)

  function chooseTheme(next: Theme) {
    setTheme(next)
    setThemeState(next)
  }

  function chooseCurrency(next: string | null) {
    setDefaultCurrency(next)
    setCurrencyState(next)
  }

  async function signOut() {
    await supabase.auth.signOut()
    navigate('/login')
  }

  return (
    <div className="space-y-8">
      <h1 className="text-4xl font-bold tracking-[-0.04em]">Preferences</h1>

      <div className="space-y-8">
        <Setting title="Appearance">
          {(['dark', 'light'] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={theme === option}
              className={optionClass(theme === option)}
              onClick={() => chooseTheme(option)}
            >
              {option === 'dark' ? 'Dark' : 'Light'}
            </button>
          ))}
        </Setting>

        <Setting
          title="Default currency"
          hint="New tastings start in this currency. Last used picks up whatever you chose last time."
        >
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
