import { useEffect, useRef, type ReactNode } from 'react'
import { Link, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router'
import { BarChart3, LogOut, NotebookPen, Plus, UserRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { GlassIcon } from '@/components/wine-bits'
import { supabase, AUTH_LINK_TYPE } from '@/lib/supabase'
import { cn } from '@/lib/utils'

export function Layout() {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const redirected = useRef(false)

  // Invite/recovery links land authenticated but without a chosen password.
  useEffect(() => {
    if (AUTH_LINK_TYPE && !redirected.current && location.pathname !== '/welcome') {
      redirected.current = true
      navigate('/welcome', { replace: true })
    }
  }, [navigate, location.pathname])

  async function signOut() {
    await supabase.auth.signOut()
    navigate('/login')
  }

  // Log and Wines are the two views of the browse page; switching keeps the
  // active filters.
  const onBrowse = location.pathname === '/'
  const browseTo = (view: 'log' | 'wines') => {
    const params = new URLSearchParams(onBrowse ? searchParams : undefined)
    if (view === 'log') params.delete('view')
    else params.set('view', view)
    const query = params.toString()
    return query ? `/?${query}` : '/'
  }
  const wineView = searchParams.get('view') === 'wines'

  return (
    <div className="min-h-svh bg-background">
      {/* Insets keep content clear of the iOS status bar and home indicator
          when launched as a home-screen app. */}
      <main className="mx-auto w-full max-w-3xl px-4 pt-[calc(1.25rem+env(safe-area-inset-top))] pb-[calc(7rem+env(safe-area-inset-bottom))]">
        <Outlet />
      </main>
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg"
      >
        <div className="mx-auto grid h-16 max-w-3xl grid-cols-5 items-center px-2">
          <TabLink to={browseTo('log')} label="Log" active={onBrowse && !wineView}>
            <NotebookPen className="size-[22px]" />
          </TabLink>
          <TabLink
            to={browseTo('wines')}
            label="Wines"
            active={(onBrowse && wineView) || location.pathname.startsWith('/wines/')}
          >
            <GlassIcon className="size-[22px]" />
          </TabLink>
          <Link
            to="/log"
            aria-label="Log a wine"
            className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/85"
          >
            <Plus className="size-[22px]" strokeWidth={2.5} />
          </Link>
          <TabLink to="/stats" label="Stats" active={location.pathname === '/stats'}>
            <BarChart3 className="size-[22px]" />
          </TabLink>
          <Popover>
            <PopoverTrigger asChild>
              <button type="button" className={tabClass(false)}>
                <UserRound className="size-[22px]" />
                Account
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" side="top" className="w-44 p-1">
              <Button variant="ghost" className="w-full justify-start" onClick={signOut}>
                <LogOut className="size-4" />
                Sign out
              </Button>
            </PopoverContent>
          </Popover>
        </div>
      </nav>
    </div>
  )
}

function tabClass(active: boolean) {
  return cn(
    'flex h-12 flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors',
    active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
  )
}

function TabLink({
  to,
  label,
  active,
  children,
}: {
  to: string
  label: string
  active: boolean
  children: ReactNode
}) {
  return (
    <Link to={to} aria-current={active ? 'page' : undefined} className={tabClass(active)}>
      {children}
      {label}
    </Link>
  )
}
