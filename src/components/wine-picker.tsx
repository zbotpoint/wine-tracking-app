import { useEffect, useRef, useState, type RefObject } from 'react'
import { Plus, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import type { Suggestion } from '@/components/suggest-input'
import { plainInputClass } from '@/components/value-display'
import { dismissKeyboard } from '@/lib/keyboard'
import { formatWineTitle } from '@/lib/labels'
import type { WineWithTastings } from '@/lib/queries/wines'

export function wineSuggestions(wines: WineWithTastings[]): Suggestion[] {
  return wines.map((wine) => ({
    value: wine.id,
    label: `${formatWineTitle(wine)}${wine.producer ? ` — ${wine.producer}` : ''}`,
    hint: wine.tastings.length > 0 ? `logged ×${wine.tastings.length}` : undefined,
  }))
}

// Picks an existing wine or starts a new one. Opens full screen on phones so
// the keyboard and a long list of wines have the whole screen to themselves.
//
// Uncontrolled, it shows a search button and opens as soon as it appears.
// Controlled (open/onOpenChange), it has no button: the caller opens it and,
// to get the iOS keyboard, focuses searchRef in the same tap.
export function WinePicker({
  wines,
  onPick,
  onCreate,
  open: openProp,
  onOpenChange: onOpenChangeProp,
  searchRef: searchRefProp,
}: {
  wines: Suggestion[]
  onPick: (wine: Suggestion) => void
  onCreate: (name: string) => void
  open?: boolean
  onOpenChange?: (open: boolean) => void
  searchRef?: RefObject<HTMLInputElement | null>
}) {
  const controlled = openProp !== undefined
  const [openState, setOpenState] = useState(false)
  const open = controlled ? openProp : openState
  const ownSearchRef = useRef<HTMLInputElement>(null)
  const searchRef = searchRefProp ?? ownSearchRef
  // Choosing the wine is the first step of logging one, so the picker opens
  // as soon as it appears. From an effect, so the tap that got here has
  // finished first.
  useEffect(() => {
    if (!controlled) setOpenState(true)
  }, [controlled])
  const [text, setText] = useState('')

  const needle = text.trim().toLowerCase()
  const filtered = needle
    ? wines.filter((w) => `${w.label} ${w.hint ?? ''}`.toLowerCase().includes(needle))
    : wines
  const exact = wines.find((w) => w.label.toLowerCase() === needle)
  const canCreate = needle.length > 0 && !exact

  function onOpenChange(next: boolean) {
    if (controlled) onOpenChangeProp?.(next)
    else setOpenState(next)
    if (!next) setText('')
  }

  function pick(wine: Suggestion) {
    onPick(wine)
    onOpenChange(false)
  }

  function create() {
    onCreate(text.trim())
    onOpenChange(false)
  }

  const rowClass =
    'flex w-full items-center gap-3 rounded-sm px-2 py-3 text-left text-base hover:bg-accent'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {!controlled && (
        <DialogTrigger asChild>
          <button
            type="button"
            className="flex h-11 w-full items-center gap-2.5 rounded-sm text-left text-base text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Search className="size-4 shrink-0" />
            Search wines, or type a new one…
          </button>
        </DialogTrigger>
      )}
      <DialogContent
        aria-describedby={undefined}
        // Full screen there is no outside to tap; ignoring outside
        // interactions keeps the tap that opened it from closing it.
        onInteractOutside={(e) => e.preventDefault()}
        // Focus the search box, not the first button (Close) as the dialog
        // would by default.
        onOpenAutoFocus={(e) => {
          e.preventDefault()
          searchRef.current?.focus()
        }}
        showCloseButton={false}
        className="flex flex-col gap-0 p-0 sm:h-[min(40rem,85dvh)] sm:max-w-lg max-sm:inset-0 max-sm:top-0 max-sm:left-0 max-sm:h-dvh max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-none max-sm:pt-(--top-clearance) max-sm:pb-[max(env(safe-area-inset-bottom),var(--keyboard-inset))] max-sm:ring-0 max-sm:data-open:zoom-in-100 max-sm:data-closed:zoom-out-100"
      >
        <div className="flex items-center justify-between gap-2 py-2 pr-2 pl-4 sm:pt-4">
          <DialogTitle className="text-lg">Find or add a wine</DialogTitle>
          <DialogClose asChild>
            <Button variant="ghost" size="icon" className="size-11" aria-label="Close">
              <X className="size-5" />
            </Button>
          </DialogClose>
        </div>
        <div className="border-b px-4 pb-3">
          <Input
            ref={searchRef}
            autoComplete="off"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter') return
              e.preventDefault()
              if (exact) pick(exact)
              else if (canCreate) create()
              else if (filtered.length > 0) pick(filtered[0])
            }}
            placeholder="Wine name or producer"
            aria-label="Search wines"
            className={plainInputClass}
          />
        </div>
        <div
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2"
          onTouchStart={dismissKeyboard}
        >
          {canCreate && (
            <button type="button" className={rowClass} onClick={create}>
              <Plus className="size-4 shrink-0" />
              <span className="truncate">New wine: “{text.trim()}”</span>
            </button>
          )}
          {filtered.map((wine) => (
            <button key={wine.value} type="button" className={rowClass} onClick={() => pick(wine)}>
              <span className="min-w-0 flex-1 truncate">{wine.label}</span>
              {wine.hint && (
                <span className="shrink-0 text-sm text-muted-foreground">{wine.hint}</span>
              )}
            </button>
          ))}
          {filtered.length === 0 && !canCreate && (
            <p className="px-2 py-6 text-center text-sm text-muted-foreground">
              No wines logged yet. Type a name to add one.
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
