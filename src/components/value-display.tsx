import { Pencil } from 'lucide-react'
import { cn } from '@/lib/utils'

// A form value shown as bold text with a pen beside it instead of a text box.
// The whole row is the tap target that starts editing.
export const valueButtonClass =
  'flex w-full min-w-0 items-start gap-2 rounded-sm py-1 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50'

// The search/entry box inside full-screen pickers and editors: no fill, no
// focus highlight, just text on the screen's own background.
export const plainInputClass =
  'h-12 rounded-none border-0 bg-transparent px-0 text-lg shadow-none focus-visible:border-transparent focus-visible:ring-0'

export function ValueDisplay({
  value,
  placeholder,
  multiline = false,
}: {
  value: string
  placeholder?: string
  multiline?: boolean
}) {
  return (
    <>
      <span
        className={cn(
          'min-w-0 flex-1 text-lg leading-snug',
          multiline ? 'line-clamp-4 whitespace-pre-wrap' : 'truncate',
          value ? 'font-semibold text-foreground' : 'text-muted-foreground',
        )}
      >
        {value || placeholder}
      </span>
      <Pencil className="mt-1 size-4 shrink-0 text-muted-foreground" aria-hidden />
    </>
  )
}
