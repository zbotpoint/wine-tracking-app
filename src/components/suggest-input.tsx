import { useEffect, useState, type ReactNode } from 'react'
import { Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { plainInputClass, ValueDisplay, valueButtonClass } from '@/components/value-display'
import { dismissKeyboard } from '@/lib/keyboard'
import { useIsSmallScreen } from '@/lib/use-small-screen'
import { cn } from '@/lib/utils'

export type Suggestion = {
  value: string
  label: string
  hint?: string
}

type SuggestInputProps = {
  // Heading for the full-screen picker used on phones.
  label: string
  text: string
  onTextChange: (text: string) => void
  suggestions: Suggestion[]
  onPick: (suggestion: Suggestion) => void
  // Free text that matches no suggestion: offered as an "Add …" row when set.
  onCreate?: (text: string) => void
  createPrefix?: string
  // When true, text that isn't a suggestion is cleared on blur.
  matchOnly?: boolean
  // When true, free text is committed via onCreate when the input blurs.
  commitOnBlur?: boolean
  placeholder?: string
  inputMode?: 'text' | 'numeric'
  id?: string
  autoFocus?: boolean
  // Shown as the field's value instead of the typed text, for fields whose
  // value is a list built up one pick at a time.
  displayValue?: string
  // Rendered with the search box, e.g. removable chips for the picks so far.
  children?: ReactNode
  // Called after the field is left (picker closed, or input blurred), once any
  // typed text has been committed, e.g. to drop an optional field left empty.
  onDone?: () => void
  // Replaces the bold value-and-pen that opens the picker, e.g. with a button.
  triggerClassName?: string
  triggerContent?: ReactNode
}

export function SuggestInput({
  label,
  text,
  onTextChange,
  suggestions,
  onPick,
  onCreate,
  createPrefix = 'Add',
  matchOnly = false,
  commitOnBlur = false,
  placeholder,
  inputMode = 'text',
  id,
  autoFocus,
  displayValue,
  children,
  onDone,
  triggerClassName = valueButtonClass,
  triggerContent,
}: SuggestInputProps) {
  const fullScreen = useIsSmallScreen()
  const [open, setOpen] = useState(false)
  // Inline (larger screens), the field shows its value until tapped.
  const [editing, setEditing] = useState(autoFocus === true)
  // Full screen, revealing a field opens its picker straight away. Opening
  // from an effect, after the tap that revealed the field has finished,
  // keeps that same tap from counting as a click outside and closing it.
  const [openOnMount] = useState(fullScreen && autoFocus === true)
  useEffect(() => {
    if (openOnMount) setOpen(true)
  }, [openOnMount])

  const needle = text.trim().toLowerCase()
  const filtered = needle
    ? suggestions.filter((s) => `${s.label} ${s.hint ?? ''}`.toLowerCase().includes(needle))
    : suggestions
  const exact = suggestions.find((s) => s.label.toLowerCase() === needle)
  const canCreate = onCreate != null && needle.length > 0 && !exact

  function pick(suggestion: Suggestion) {
    onPick(suggestion)
    setOpen(false)
  }

  function commitFreeText() {
    if (!needle) return
    if (exact) {
      pick(exact)
    } else if (onCreate) {
      onCreate(text.trim())
      setOpen(false)
    } else if (matchOnly) {
      onTextChange('')
    }
  }

  // Leaving the field (blur inline, closing the picker full screen).
  function onLeave() {
    setOpen(false)
    if (matchOnly && needle && !exact) onTextChange('')
    if (matchOnly && exact) pick(exact)
    if (commitOnBlur && needle) commitFreeText()
    onDone?.()
  }

  function onEnter() {
    if (filtered.length > 0 && (exact || !canCreate)) {
      pick(exact ?? filtered[0])
    } else {
      commitFreeText()
    }
  }

  if (fullScreen) {
    const rowClass =
      'flex w-full items-center gap-3 rounded-sm px-2 py-3 text-left text-base hover:bg-accent'
    return (
      <Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : onLeave())}>
        <DialogTrigger asChild>
          <button id={id} type="button" className={triggerClassName}>
            {triggerContent ?? <ValueDisplay value={displayValue ?? text} placeholder={placeholder} />}
          </button>
        </DialogTrigger>
        <DialogContent
          aria-describedby={undefined}
          // Full screen there is no outside to tap; ignoring outside
          // interactions keeps the tap that opened it from closing it.
          onInteractOutside={(e) => e.preventDefault()}
          showCloseButton={false}
          className="inset-0 top-0 left-0 flex h-dvh max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none p-0 pt-(--top-clearance) pb-[max(env(safe-area-inset-bottom),var(--keyboard-inset))] ring-0 data-open:zoom-in-100 data-closed:zoom-out-100"
        >
          <div className="flex items-center justify-between gap-2 py-2 pr-2 pl-4">
            <DialogTitle className="text-lg">{label}</DialogTitle>
            <DialogClose asChild>
              <Button variant="ghost" size="icon" className="size-11" aria-label="Close">
                <X className="size-5" />
              </Button>
            </DialogClose>
          </div>
          <div className="border-b px-4 pb-3">
            <Input
              autoFocus
              value={text}
              autoComplete="off"
              inputMode={inputMode}
              placeholder={placeholder}
              aria-label={label}
              className={plainInputClass}
              onChange={(e) => onTextChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  onEnter()
                }
              }}
            />
            {children && <div className="pt-3">{children}</div>}
          </div>
          <div
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2"
            onTouchStart={dismissKeyboard}
          >
            {canCreate && (
              <button type="button" className={rowClass} onClick={commitFreeText}>
                <Plus className="size-4 shrink-0" />
                <span className="truncate">
                  {createPrefix} “{text.trim()}”
                </span>
              </button>
            )}
            {/* With the current value typed out exactly, list everything so
                another option is one tap away. */}
            {(exact ? suggestions : filtered).map((suggestion) => (
              <button
                key={suggestion.value}
                type="button"
                className={rowClass}
                onClick={() => pick(suggestion)}
              >
                <span className="min-w-0 flex-1 truncate">{suggestion.label}</span>
                {suggestion.hint && (
                  <span className="shrink-0 text-sm text-muted-foreground">{suggestion.hint}</span>
                )}
              </button>
            ))}
            {filtered.length === 0 && !canCreate && (
              <p className="px-2 py-6 text-center text-sm text-muted-foreground">No matches</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  if (!editing) {
    return (
      <button id={id} type="button" className={triggerClassName} onClick={() => setEditing(true)}>
        {triggerContent ?? <ValueDisplay value={displayValue ?? text} placeholder={placeholder} />}
      </button>
    )
  }

  return (
    <div className="space-y-2">
      <div className="relative">
        <Input
          id={id}
          value={text}
          autoFocus
          autoComplete="off"
          inputMode={inputMode}
          placeholder={placeholder}
          onChange={(e) => {
            onTextChange(e.target.value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => {
            onLeave()
            setEditing(false)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              onEnter()
            }
            if (e.key === 'Escape') setOpen(false)
          }}
        />
        {open && (filtered.length > 0 || canCreate) && (
          <ul
            className={cn(
              'absolute top-full right-0 left-0 z-50 mt-1 max-h-56 overflow-y-auto',
              'rounded-md border bg-popover p-1 text-popover-foreground shadow-md',
            )}
          >
            {filtered.map((suggestion) => (
              <li key={suggestion.value}>
                <button
                  type="button"
                  className="flex w-full items-center gap-2 rounded-sm px-2 py-2 text-left text-sm hover:bg-accent"
                  // onMouseDown so the click wins the race against input blur.
                  onMouseDown={(e) => {
                    e.preventDefault()
                    pick(suggestion)
                  }}
                >
                  <span className="flex-1 truncate">{suggestion.label}</span>
                  {suggestion.hint && (
                    <span className="shrink-0 text-xs text-muted-foreground">{suggestion.hint}</span>
                  )}
                </button>
              </li>
            ))}
            {canCreate && (
              <li>
                <button
                  type="button"
                  className="flex w-full items-center gap-2 rounded-sm px-2 py-2 text-left text-sm hover:bg-accent"
                  onMouseDown={(e) => {
                    e.preventDefault()
                    commitFreeText()
                  }}
                >
                  <Plus className="size-4 shrink-0" />
                  <span className="truncate">
                    {createPrefix} “{text.trim()}”
                  </span>
                </button>
              </li>
            )}
          </ul>
        )}
      </div>
      {/* preventDefault keeps the input focused, so tapping a chip doesn't
          end editing before its click lands. */}
      {children && <div onMouseDown={(e) => e.preventDefault()}>{children}</div>}
    </div>
  )
}
