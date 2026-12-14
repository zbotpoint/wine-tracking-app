import { useState } from 'react'
import { Navigate, useLocation } from 'react-router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { FieldError } from '@/components/field-error'
import { GlassIcon } from '@/components/wine-bits'
import { useAuth } from '@/lib/auth'
import { supabase } from '@/lib/supabase'

export function LoginPage() {
  const { session, loading } = useAuth()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (!loading && session) {
    const from = (location.state as { from?: { pathname: string } } | null)?.from
    return <Navigate to={from?.pathname ?? '/'} replace />
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
    setSubmitting(false)
    if (signInError) {
      setError(
        signInError.message === 'Invalid login credentials'
          ? 'Wrong email or password.'
          : signInError.message,
      )
    }
  }

  // Underlined fields with no fill: the form reads as text on the page.
  const fieldClass =
    'h-12 rounded-none border-0 border-b border-foreground/15 bg-transparent px-0 text-lg focus-visible:border-foreground/60 focus-visible:ring-0'

  return (
    // Anchored near the top rather than centred, so the iPhone keyboard
    // doesn't cover the fields (the page itself doesn't scroll). Sized like
    // the app shell (see layout.tsx), so the Sign in bar at the bottom reaches
    // the real bottom edge.
    <div className="fixed inset-x-0 top-0 h-dvh [@media(display-mode:standalone)]:h-[100vh] bg-background px-6 pt-[calc(var(--top-clearance)+3rem)]">
      <div className="mx-auto w-full max-w-sm space-y-14">
        <div className="space-y-5">
          <GlassIcon className="size-11 text-primary" />
          <h1 className="text-5xl leading-none font-bold tracking-[-0.045em]">Wine Log</h1>
        </div>
        <form onSubmit={onSubmit} className="space-y-8">
          <div className="space-y-1">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={fieldClass}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={fieldClass}
            />
          </div>
          <FieldError message={error ?? undefined} />
          <Button
            type="submit"
            variant="ghost"
            className="absolute inset-x-0 bottom-0 h-auto rounded-none border-0 bg-primary pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] text-base text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"
            disabled={submitting}
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
      </div>
    </div>
  )
}
