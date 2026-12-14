import { useEffect, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { useQuery } from '@tanstack/react-query'
import { Link, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router'
import { LogOut, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ChartBarIcon, GlassIcon, NotepadIcon, UserIcon } from '@/components/wine-bits'
import { WinePicker, wineSuggestions } from '@/components/wine-picker'
import { winesQuery } from '@/lib/queries/wines'
import { supabase, AUTH_LINK_TYPE } from '@/lib/supabase'
import { cn } from '@/lib/utils'

export function Layout() {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const redirected = useRef(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  // The content area, not the window, scrolls, so each new screen has to be
  // brought back to the top explicitly.
  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0)
  }, [location.pathname])

  // iOS lifts fixed elements above the on-screen keyboard, so the tab bar
  // floats mid-screen while typing. Hide it whenever a text field has focus.
  const [typing, setTyping] = useState(false)
  useEffect(() => {
    // Opening the keyboard makes iOS scroll the window itself to reveal the
    // field, and it doesn't always scroll back when the keyboard closes. Only
    // the content area is meant to scroll, so put the window back at the top,
    // or the whole shell (and the tab bar with it) stays shifted up.
    const resetWindowScroll = () => {
      if (window.scrollY !== 0) window.scrollTo(0, 0)
    }
    const onFocusIn = (e: FocusEvent) => setTyping(isTextField(e.target))
    const onFocusOut = (e: FocusEvent) => {
      const stillTyping = isTextField(e.relatedTarget)
      setTyping(stillTyping)
      if (!stillTyping) requestAnimationFrame(resetWindowScroll)
    }
    // Covers the keyboard being dismissed while the field keeps focus: the
    // visual viewport grows back to the full window height.
    const onViewportResize = () => {
      const viewport = window.visualViewport
      if (viewport && viewport.height >= window.innerHeight - 1) resetWindowScroll()
    }
    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('focusout', onFocusOut)
    window.visualViewport?.addEventListener('resize', onViewportResize)
    return () => {
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('focusout', onFocusOut)
      window.visualViewport?.removeEventListener('resize', onViewportResize)
    }
  }, [])

  // Invite/recovery links land authenticated but without a chosen password.
  useEffect(() => {
    if (AUTH_LINK_TYPE && !redirected.current && location.pathname !== '/welcome') {
      redirected.current = true
      navigate('/welcome', { replace: true })
    }
  }, [navigate, location.pathname])

  // Logging a wine starts by finding or adding it. The picker opens and its
  // search box is focused within this same tap (flushSync renders it first),
  // which is the only way iOS will show the keyboard straight away.
  const { data: wines = [] } = useQuery(winesQuery)
  const [winePickerOpen, setWinePickerOpen] = useState(false)
  const wineSearchRef = useRef<HTMLInputElement>(null)
  function openWinePicker() {
    flushSync(() => setWinePickerOpen(true))
    wineSearchRef.current?.focus()
  }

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
    // A fixed shell that never scrolls itself: only the content area does, and
    // the tab bar sits at the shell's bottom with content scrolling behind it
    // for the frosted effect. Because nothing else is in the page, the window
    // has nothing to scroll out of place. In the iOS home-screen app, 100dvh
    // and inset: 0 come up one status bar short of the screen (WebKit bug
    // 301108); 100vh is the full height there. (See also index.css.)
    <div className="fixed inset-x-0 top-0 h-dvh [@media(display-mode:standalone)]:h-[100vh] bg-background">
      <div ref={scrollRef} className="h-full overflow-x-hidden overflow-y-auto">
        {/* The top inset keeps content clear of the iOS status bar when
            launched as a home-screen app; the bottom padding clears the bar. */}
        <main
          className={cn(
            'mx-auto w-full max-w-3xl px-4 pt-(--top-clearance)',
            // Log a wine has no tab bar; its Save button ends the page instead.
            location.pathname === '/log'
              ? 'pb-0'
              : 'pb-[calc(6.5rem+env(safe-area-inset-bottom))]',
          )}
        >
          <Outlet />
        </main>
      </div>
      {/* Log a wine is a focused task with its own Save bar in this spot. */}
      {location.pathname !== '/log' && (
        <nav
          aria-label="Main"
          className={cn(
            'absolute inset-x-0 bottom-0 z-40 pb-[env(safe-area-inset-bottom)]',
            typing && 'max-sm:hidden',
          )}
        >
          {/* The frosted bar is its own layer with a round hole cut where the
              log button sits, so that button shows the content behind it
              rather than more frosting. The hole is a little smaller than the
              52px button so its edge always covers the hole's edge, leaving no
              gap even if the two are a pixel or two apart on a device. */}
          <div
            aria-hidden
            className="absolute inset-0 border-t bg-background/85 backdrop-blur-lg [mask-image:radial-gradient(circle_at_50%_32px,transparent_23px,black_24px)]"
          />
          <div className="relative mx-auto grid h-16 max-w-3xl grid-cols-5 items-center px-2">
            <TabLink to={browseTo('log')} label="Log" active={onBrowse && !wineView}>
              <NotepadIcon className="size-[22px]" />
            </TabLink>
            <TabLink
              to={browseTo('wines')}
              label="Wines"
              active={(onBrowse && wineView) || location.pathname.startsWith('/wines/')}
            >
              <GlassIcon className="size-[22px]" />
            </TabLink>
            <button
              type="button"
              aria-label="Log a wine"
              onClick={openWinePicker}
              // The shared accent, mixed a little further towards the page colour.
              style={{ backgroundColor: 'rgb(103 19 37 / 0.65)' }}
              className="wine-accent mx-auto flex size-13 items-center justify-center rounded-full text-primary-foreground transition-[filter] hover:brightness-125"
            >
              <Plus className="size-[22px]" strokeWidth={2.5} />
            </button>
            <TabLink to="/stats" label="Stats" active={location.pathname === '/stats'}>
              <ChartBarIcon className="size-[22px]" />
            </TabLink>
            <Popover>
              <PopoverTrigger asChild>
                <button type="button" className={tabClass(false)}>
                  <UserIcon className="size-[22px]" />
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
      )}
      <WinePicker
        open={winePickerOpen}
        onOpenChange={setWinePickerOpen}
        searchRef={wineSearchRef}
        wines={wineSuggestions(wines)}
        onPick={(wine) => navigate(`/log?wine=${wine.value}`)}
        onCreate={(name) => navigate('/log', { state: { newWine: name } })}
      />
    </div>
  )
}

const NON_TEXT_INPUT_TYPES = new Set(['button', 'checkbox', 'file', 'radio', 'reset', 'submit'])

function isTextField(target: EventTarget | null) {
  if (target instanceof HTMLTextAreaElement) return true
  if (target instanceof HTMLInputElement) return !NON_TEXT_INPUT_TYPES.has(target.type)
  return target instanceof HTMLElement && target.isContentEditable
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
