import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

// Each form section gets its own accent from the approved palette:
// wine = bordeaux, occasion = gold, review = violet.
const ACCENTS = {
  wine: '#B23A3F',
  occasion: '#F8DE7E',
  review: '#8E4585',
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
  const colour = ACCENTS[accent]
  return (
    // -mx-4/px-4 take the dividing line and its glow out to the screen edges
    // (the page's own side padding); the glow fades down from the line in
    // the section's colour.
    <section
      className={cn('-mx-4 min-h-44 space-y-4 border-t px-4 pt-6 pb-2', collapsed && 'opacity-60')}
      style={{
        borderTopColor: `${colour}66`,
        backgroundImage: `linear-gradient(to bottom, ${colour}1f, transparent 10rem)`,
      }}
    >
      <div className="flex min-h-8 items-center justify-between gap-2">
        <h2 className="flex items-center gap-2.5 text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
          <span aria-hidden className="h-0.5 w-4 rounded-full" style={{ backgroundColor: colour }} />
          {title}
        </h2>
        {action}
      </div>
      {!collapsed && children}
    </section>
  )
}
