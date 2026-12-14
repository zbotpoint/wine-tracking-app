import type { ReactNode } from 'react'
import { Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'

// An optional form field revealed by an AddFieldButton. The ✕ sits beside the
// control itself and clears the value and collapses the field.
export function FieldSection({
  label,
  htmlFor,
  onRemove,
  hint,
  children,
}: {
  label: string
  htmlFor?: string
  onRemove: () => void
  hint?: string
  children: ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">{children}</div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="shrink-0 text-muted-foreground"
          aria-label={`Remove ${label.toLowerCase()}`}
          onClick={onRemove}
        >
          <X className="size-4" />
        </Button>
      </div>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

export function AddFieldButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase"
      onClick={onClick}
    >
      <Plus className="size-4" />
      {label}
    </Button>
  )
}

// A chosen value (a varietal, a flavour) shown as a chip. The whole chip is
// the remove button, so it's an easy target on a phone.
export function RemovableChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <button
      type="button"
      aria-label={`Remove ${label}`}
      onClick={onRemove}
      className="wine-accent flex h-10 items-center gap-2 rounded-[0.5rem] pr-2.5 pl-3.5 text-base text-primary-foreground"
    >
      {label}
      <X className="size-4 opacity-70" aria-hidden />
    </button>
  )
}
