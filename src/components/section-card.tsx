import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

// Each form section gets its own accent from the approved palette:
// wine = bordeaux, occasion = gold, review = violet.
const ACCENTS = {
  wine: 'bg-[#B23A3F]',
  occasion: 'bg-[#F8DE7E]',
  review: 'bg-[#8E4585]',
} as const

export type SectionAccent = keyof typeof ACCENTS

export function SectionCard({
  title,
  accent,
  action,
  collapsed = false,
  children,
}: {
  title: string
  accent: SectionAccent
  action?: ReactNode
  collapsed?: boolean
  children: ReactNode
}) {
  return (
    <section className={cn('space-y-4 border-t pt-6 pb-2', collapsed && 'opacity-60')}>
      <div className="flex min-h-8 items-center justify-between gap-2">
        <h2 className="flex items-center gap-2.5 text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
          <span aria-hidden className={cn('h-0.5 w-4 rounded-full', ACCENTS[accent])} />
          {title}
        </h2>
        {action}
      </div>
      {!collapsed && children}
    </section>
  )
}
