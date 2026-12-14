import { useMemo, useState, useSyncExternalStore } from 'react'
import { Check, ChevronDown, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

export type FilterOption = {
  value: string
  label: string
  node?: ReactNode
}

const SEARCH_THRESHOLD = 8

// Below Tailwind's `sm` breakpoint the picker opens full screen, so the
// on-screen keyboard can't push a floating list around.
const SMALL_SCREEN_QUERY = '(max-width: 639px)'

function subscribeToSmallScreen(onChange: () => void) {
  const query = window.matchMedia(SMALL_SCREEN_QUERY)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function useIsSmallScreen() {
  return useSyncExternalStore(subscribeToSmallScreen, () =>
    window.matchMedia(SMALL_SCREEN_QUERY).matches,
  )
}

// A filter dropdown that stays usable with long option lists: a search box
// appears once there are enough options to scroll.
export function FilterSelect({
  label,
  anyLabel,
  value,
  options,
  onChange,
  disabled,
}: {
  label: string
  anyLabel: string
  value: string | null
  options: FilterOption[]
  onChange: (value: string | null) => void
  disabled?: boolean
}) {
  const fullScreen = useIsSmallScreen()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')

  const selected = options.find((o) => o.value === value)
  const needle = query.trim().toLowerCase()
  const filtered = useMemo(
    () => (needle ? options.filter((o) => o.label.toLowerCase().includes(needle)) : options),
    [options, needle],
  )

  function onOpenChange(next: boolean) {
    setOpen(next)
    if (!next) setQuery('')
  }

  function choose(next: string | null) {
    onChange(next)
    onOpenChange(false)
  }

  const trigger = (
    // Mirrors SelectTrigger size="sm" so filters look identical whether
    // they're a native select or this searchable picker.
    <button
      type="button"
      role="combobox"
      aria-expanded={open}
      disabled={disabled}
      className={cn(
        'flex h-8 w-fit shrink-0 items-center justify-between gap-1.5 rounded-md border border-input bg-input/30 py-2 pr-2 pl-2.5 text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow] outline-none hover:bg-input/50 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50',
        // Matches the native trigger's data-placeholder styling.
        !selected && 'text-muted-foreground',
      )}
    >
      <span className="truncate">{selected?.label ?? label}</span>
      <ChevronDown className="pointer-events-none size-4 shrink-0 text-muted-foreground" />
    </button>
  )

  const optionClass = cn(
    'flex w-full items-center gap-2 rounded-sm px-2 text-left hover:bg-accent',
    fullScreen ? 'py-3 text-base' : 'py-2 text-sm',
  )

  const picker = (
    <>
      {options.length > SEARCH_THRESHOLD && (
        <div className={cn('border-b', fullScreen ? 'px-4 pb-3' : 'p-2')}>
          <Input
            // Full screen, the keyboard only opens when the search box is tapped.
            autoFocus={!fullScreen}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search…"
            className={fullScreen ? 'h-11' : 'h-8'}
          />
        </div>
      )}
      <div className={cn('overflow-y-auto p-1', fullScreen ? 'min-h-0 flex-1 px-2' : 'max-h-64')}>
        <button type="button" className={optionClass} onClick={() => choose(null)}>
          <span className="flex-1 truncate">{anyLabel}</span>
          {value === null && <Check className="size-4 shrink-0" />}
        </button>
        {filtered.map((option) => (
          <button
            key={option.value}
            type="button"
            className={optionClass}
            onClick={() => choose(option.value)}
          >
            <span className="flex-1 truncate">{option.node ?? option.label}</span>
            {option.value === value && <Check className="size-4 shrink-0" />}
          </button>
        ))}
        {filtered.length === 0 && (
          <p className="px-2 py-4 text-center text-sm text-muted-foreground">No matches</p>
        )}
      </div>
    </>
  )

  if (fullScreen) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogTrigger asChild>{trigger}</DialogTrigger>
        <DialogContent
          aria-describedby={undefined}
          showCloseButton={false}
          className="inset-0 top-0 left-0 flex h-dvh max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none p-0 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] ring-0 data-open:zoom-in-100 data-closed:zoom-out-100"
        >
          <div className="flex items-center justify-between gap-2 py-2 pr-2 pl-4">
            <DialogTitle className="text-lg">{label}</DialogTitle>
            <DialogClose asChild>
              <Button variant="ghost" size="icon" className="size-11" aria-label="Close">
                <X className="size-5" />
              </Button>
            </DialogClose>
          </div>
          {picker}
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent className="w-56 p-0" align="start">
        {picker}
      </PopoverContent>
    </Popover>
  )
}
