import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { plainInputClass, ValueDisplay, valueButtonClass } from '@/components/value-display'
import { useIsSmallScreen } from '@/lib/use-small-screen'

// Free text shown as a bold value with a pen. Tapping it edits: full screen on
// phones, so the keyboard doesn't slide the form around, and in place
// elsewhere.
export function EditableText({
  id,
  label,
  value,
  onChange,
  onBlur,
  placeholder,
  multiline = false,
  autoOpen = false,
  inputMode,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  onBlur: () => void
  placeholder: string
  multiline?: boolean
  // Start editing straight away, e.g. when the field was just added.
  autoOpen?: boolean
  inputMode?: 'text' | 'decimal'
}) {
  const fullScreen = useIsSmallScreen()
  const [editing, setEditing] = useState(!fullScreen && autoOpen)
  // Full screen, open from an effect so the tap that added the field has
  // finished first.
  const [openOnMount] = useState(fullScreen && autoOpen)
  useEffect(() => {
    if (openOnMount) setEditing(true)
  }, [openOnMount])

  const display = (
    <ValueDisplay value={value} placeholder={placeholder} multiline={multiline} />
  )

  if (fullScreen) {
    return (
      <Dialog
        open={editing}
        onOpenChange={(next) => {
          setEditing(next)
          if (!next) onBlur()
        }}
      >
        <DialogTrigger asChild>
          <button id={id} type="button" className={valueButtonClass}>
            {display}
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
              <Button variant="ghost" className="h-11 text-base">
                Done
              </Button>
            </DialogClose>
          </div>
          {multiline ? (
            <Textarea
              autoFocus
              aria-label={label}
              placeholder={placeholder}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              className="min-h-0 flex-1 resize-none rounded-none border-0 bg-transparent px-4 py-2 text-lg focus-visible:border-transparent focus-visible:ring-0 [field-sizing:fixed]"
            />
          ) : (
            <div className="px-4">
              <Input
                autoFocus
                autoComplete="off"
                inputMode={inputMode}
                aria-label={label}
                placeholder={placeholder}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    setEditing(false)
                    onBlur()
                  }
                }}
                className={plainInputClass}
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    )
  }

  if (!editing) {
    return (
      <button id={id} type="button" className={valueButtonClass} onClick={() => setEditing(true)}>
        {display}
      </button>
    )
  }

  const finish = () => {
    setEditing(false)
    onBlur()
  }
  return multiline ? (
    <Textarea
      id={id}
      autoFocus
      rows={3}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onBlur={finish}
    />
  ) : (
    <Input
      id={id}
      autoFocus
      autoComplete="off"
      inputMode={inputMode}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onBlur={finish}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault()
          finish()
        }
      }}
    />
  )
}
