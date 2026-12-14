import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { useIsSmallScreen } from '@/lib/use-small-screen'
import { cn } from '@/lib/utils'

// A notes textarea. On phones it opens a full-screen editor instead, so the
// keyboard doesn't slide the whole form up underneath it.
export function NotesInput({
  id,
  label,
  value,
  onChange,
  onBlur,
  placeholder,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  onBlur: () => void
  placeholder: string
}) {
  const fullScreen = useIsSmallScreen()
  const [open, setOpen] = useState(false)

  if (!fullScreen) {
    return (
      <Textarea
        id={id}
        rows={3}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
      />
    )
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) onBlur()
      }}
    >
      <DialogTrigger asChild>
        <button
          id={id}
          type="button"
          className={cn(
            'min-h-16 w-full rounded-md bg-muted px-3 py-2 text-left text-base whitespace-pre-wrap outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
            !value && 'text-muted-foreground',
          )}
        >
          <span className="line-clamp-4">{value || placeholder}</span>
        </button>
      </DialogTrigger>
      <DialogContent
        aria-describedby={undefined}
        showCloseButton={false}
        className="inset-0 top-0 left-0 flex h-dvh max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none p-0 pt-(--top-clearance) pb-[env(safe-area-inset-bottom)] ring-0 data-open:zoom-in-100 data-closed:zoom-out-100"
      >
        <div className="flex items-center justify-between gap-2 py-2 pr-2 pl-4">
          <DialogTitle className="text-lg">{label}</DialogTitle>
          <DialogClose asChild>
            <Button variant="ghost" className="h-11 text-base">
              Done
            </Button>
          </DialogClose>
        </div>
        <Textarea
          autoFocus
          aria-label={label}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="min-h-0 flex-1 resize-none rounded-none bg-transparent px-4 py-2 focus-visible:ring-0 [field-sizing:fixed]"
        />
      </DialogContent>
    </Dialog>
  )
}
