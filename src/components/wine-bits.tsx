import { COLOUR_TEXT_CLASSES, COLOUR_LABELS } from '@/lib/labels'
import { cn } from '@/lib/utils'
import type { Enums } from '@/types/database.types'

// A Bordeaux glass poured to its widest point, drawn as one solid shape so the
// glass and the wine always render in exactly the same colour.
export function GlassIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={cn('size-4 shrink-0', className)} aria-hidden>
      <path
        fillRule="evenodd"
        d="M8.15 1.45H15.85C16.9 4.1 17.4 6.35 17.4 8.4C17.4 11.3 15.3 13.5 12.3 13.58V18.2C12.3 20.2 14 21.3 16.6 21.7V22.3H7.4V21.7C10 21.3 11.7 20.2 11.7 18.2V13.58C8.7 13.5 6.6 11.3 6.6 8.4C6.6 6.35 7.1 4.1 8.15 1.45ZM8.65 2.05H15.35C16.3 4.3 16.8 6.45 16.8 8.4H7.2C7.2 6.45 7.7 4.3 8.65 2.05Z"
      />
    </svg>
  )
}

// Phosphor's Notepad icon, thin weight (MIT licence).
export function NotepadIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 256 256" fill="currentColor" className={cn('size-4 shrink-0', className)} aria-hidden>
      <path d="M164,128a4,4,0,0,1-4,4H96a4,4,0,0,1,0-8h64A4,4,0,0,1,164,128Zm-4,28H96a4,4,0,0,0,0,8h64a4,4,0,0,0,0-8ZM212,40V200a28,28,0,0,1-28,28H72a28,28,0,0,1-28-28V40a4,4,0,0,1,4-4H76V24a4,4,0,0,1,8,0V36h40V24a4,4,0,0,1,8,0V36h40V24a4,4,0,0,1,8,0V36h28A4,4,0,0,1,212,40Zm-8,4H180V56a4,4,0,0,1-8,0V44H132V56a4,4,0,0,1-8,0V44H84V56a4,4,0,0,1-8,0V44H52V200a20,20,0,0,0,20,20H184a20,20,0,0,0,20-20Z" />
    </svg>
  )
}

// Phosphor's ChartBar icon, thin weight (MIT licence).
export function ChartBarIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 256 256" fill="currentColor" className={cn('size-4 shrink-0', className)} aria-hidden>
      <path d="M224,204H212V40a4,4,0,0,0-4-4H152a4,4,0,0,0-4,4V84H96a4,4,0,0,0-4,4v44H48a4,4,0,0,0-4,4v68H32a4,4,0,0,0,0,8H224a4,4,0,0,0,0-8ZM156,44h48V204H156ZM100,92h48V204H100ZM52,140H92v64H52Z" />
    </svg>
  )
}

// Phosphor's User icon, thin weight (MIT licence).
export function UserIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 256 256" fill="currentColor" className={cn('size-4 shrink-0', className)} aria-hidden>
      <path d="M227.46,214c-16.52-28.56-43-48.06-73.68-55.09a68,68,0,1,0-51.56,0c-30.64,7-57.16,26.53-73.68,55.09a4,4,0,0,0,6.92,4C55,184.19,89.62,164,128,164s73,20.19,92.54,54a4,4,0,0,0,3.46,2,3.930,3.930,0,0,0,2-.54A4,4,0,0,0,227.46,214ZM68,96a60,60,0,1,1,60,60A60.07,60.07,0,0,1,68,96Z" />
    </svg>
  )
}

// A solid cluster of overlapping grapes. Colour it with a text-* class.
export function GrapeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={cn('size-4 shrink-0', className)} aria-hidden>
      <circle cx="7" cy="9" r="3.2" />
      <circle cx="12" cy="9" r="3.2" />
      <circle cx="17" cy="9" r="3.2" />
      <circle cx="9.5" cy="13.3" r="3.2" />
      <circle cx="14.5" cy="13.3" r="3.2" />
      <circle cx="12" cy="17.6" r="3.2" />
      <path
        d="M12 6V2.5M12 4c1.5-1.8 3.5-2.2 5.5-1.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function ColourGlass({
  colour,
  withLabel = false,
  className,
}: {
  colour: Enums<'wine_colour'>
  withLabel?: boolean
  className?: string
}) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <GlassIcon className={cn('size-3.5', COLOUR_TEXT_CLASSES[colour], className)} />
      {withLabel ? (
        <span>{COLOUR_LABELS[colour]}</span>
      ) : (
        <span className="sr-only">{COLOUR_LABELS[colour]}</span>
      )}
    </span>
  )
}

// "7.7🍇" — a white score with a violet grape in place of "/10".
export function GrapeScore({
  value,
  className,
}: {
  value: string | number
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 font-semibold text-foreground tabular-nums',
        className,
      )}
    >
      {value}
      <GrapeIcon className="size-[1.1em] text-[#8E4585]" />
    </span>
  )
}

// Ten grapes, the first `rating` of them violet.
export function GrapeRow({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-0.5">
      {Array.from({ length: 10 }, (_, i) => (
        <GrapeIcon
          key={i}
          className={cn('size-[26px]', i < rating ? 'text-[#8E4585]' : 'text-(--grape-empty)')}
        />
      ))}
    </span>
  )
}

// Tasting descriptors, in the violet of The Review section they belong to.
export function FlavourBadge({ name }: { name: string }) {
  return (
    <span className="rounded-[0.5rem] bg-[#8E4585]/25 px-2.5 py-1 text-xs text-foreground">
      {name}
    </span>
  )
}

export function RatingBadge({ rating, className }: { rating: number; className?: string }) {
  return (
    <span aria-label={`Rated ${rating} out of 10`} className={cn('shrink-0', className)}>
      <GrapeScore value={rating} className="text-xl" />
    </span>
  )
}

// "● Red Malbec" — colour and varietals as one inline phrase, used everywhere
// a wine's colour is shown.
export function ColourVarietalLine({
  colour,
  varietals,
  className,
}: {
  colour: Enums<'wine_colour'> | null
  varietals: { varietal: { id: string; name: string } }[]
  className?: string
}) {
  const names = varietals.map((wv) => wv.varietal.name).join(', ')
  if (!colour && !names) return null
  return (
    <span className={cn('inline-flex flex-wrap items-center gap-1.5', className)}>
      {names && <span>{names}</span>}
      {colour && <ColourGlass colour={colour} withLabel />}
    </span>
  )
}
