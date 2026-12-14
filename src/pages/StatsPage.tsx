import { useMemo, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { GrapeScore } from '@/components/wine-bits'
import { useUserId } from '@/lib/auth'
import { countryFlag } from '@/lib/labels'
import { countriesQuery, profilesQuery } from '@/lib/queries/lookups'
import { tastingsQuery } from '@/lib/queries/tastings'
import {
  ratingHistogram,
  summarize,
  topCountry,
  topRegion,
  topVarietal,
  vintageHistogram,
  type TopGroup,
} from '@/lib/stats'
import { cn } from '@/lib/utils'

export function StatsPage() {
  const userId = useUserId()
  const [searchParams, setSearchParams] = useSearchParams()
  const { data: profiles = [] } = useQuery(profilesQuery)
  const { data: countries = [] } = useQuery(countriesQuery)
  const { data: allTastings, isPending } = useQuery(tastingsQuery)

  const selectedUser = searchParams.get('user') ?? userId

  const tastings = useMemo(
    () => (allTastings ?? []).filter((t) => t.user_id === selectedUser),
    [allTastings, selectedUser],
  )

  const histogram = useMemo(() => ratingHistogram(tastings), [tastings])
  const vintages = useMemo(() => vintageHistogram(tastings), [tastings])
  const summary = useMemo(() => summarize(tastings), [tastings])
  const bestRegion = useMemo(() => topRegion(tastings), [tastings])
  // Stats stay presentation-free; the flag is prepended at render time.
  const bestCountry = useMemo(() => {
    const group = topCountry(tastings)
    if (!group) return null
    const country = countries.find((c) => c.name.toLowerCase() === group.label.toLowerCase())
    return country ? { ...group, label: `${countryFlag(country.code)} ${group.label}` } : group
  }, [tastings, countries])
  const bestVarietal = useMemo(() => topVarietal(tastings), [tastings])

  if (isPending) return <Skeleton className="h-64 w-full" />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-4xl font-bold tracking-[-0.04em]">Stats</h1>
        <Select
          value={selectedUser ?? undefined}
          onValueChange={(user) =>
            setSearchParams(user === userId ? {} : { user }, { replace: true })
          }
        >
          <SelectTrigger size="sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" align="end">
            {profiles.map((profile) => (
              <SelectItem key={profile.id} value={profile.id}>
                {profile.id === userId ? 'Me' : profile.display_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {tastings.length === 0 ? (
        <p className="py-20 text-center text-muted-foreground">
          No tastings logged yet.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatTile label="Tastings" value={String(summary.total)} />
            <StatTile label="Distinct wines" value={String(summary.distinctWines)} />
            <StatTile
              label="Average rating"
              value={
                summary.avgRating != null ? (
                  <GrapeScore value={summary.avgRating.toFixed(1)} className="gap-1 [&_svg]:size-5" />
                ) : (
                  '–'
                )
              }
            />
            <StatTile label="Favourite colour" value={summary.favouriteColour ?? '–'} />
          </div>

          <section className="space-y-4 border-t pt-5">
            <div className="space-y-1">
              <h2 className="font-semibold">Ratings</h2>
              <p className="text-sm text-muted-foreground">How often each rating was given</p>
            </div>
            <Histogram
              noun="Rating"
              bars={histogram.map((count, i) => ({ label: String(i + 1), count, showLabel: true }))}
            />
          </section>

          {vintages.length > 0 && (
            <section className="space-y-4 border-t pt-5">
              <div className="space-y-1">
                <h2 className="font-semibold">Vintages</h2>
                <p className="text-sm text-muted-foreground">How many tastings came from each year</p>
              </div>
              <Histogram
                noun="Vintage"
                bars={vintages.map(({ vintage, count }, i) => ({
                  label: String(vintage),
                  count,
                  // Long ranges label only the ends and every fifth year.
                  showLabel:
                    vintages.length <= 12 ||
                    i === 0 ||
                    i === vintages.length - 1 ||
                    vintage % 5 === 0,
                }))}
              />
            </section>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <TopCard title="Top country" group={bestCountry} />
            <TopCard title="Top region" group={bestRegion} />
            <TopCard title="Top varietal" group={bestVarietal} />
          </div>

          {summary.mostRelogged && (
            <p className="text-sm text-muted-foreground">
              Most re-logged wine: <span className="text-foreground">{summary.mostRelogged.label}</span>{' '}
              (×{summary.mostRelogged.count})
            </p>
          )}
        </>
      )}
    </div>
  )
}

function StatTile({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="border-t pt-3">
      <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
        {label}
      </p>
      <p className="text-2xl font-semibold tabular-nums">{value}</p>
    </div>
  )
}

function Histogram({
  noun,
  bars,
}: {
  noun: string
  bars: { label: string; count: number; showLabel: boolean }[]
}) {
  const max = Math.max(...bars.map((bar) => bar.count), 1)
  return (
    <div className="flex h-36 items-end gap-0.5" role="img" aria-label={`${noun} histogram`}>
      {bars.map(({ label, count, showLabel }) => {
        return (
          <div
            key={label}
            className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
            aria-label={`${noun} ${label}: ${count} tasting${count === 1 ? '' : 's'}`}
          >
            <span className="text-xs tabular-nums text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
              {count}
            </span>
            {count > 0 ? (
              <div
                className="w-full max-w-8 rounded-t bg-primary/80 transition-colors group-hover:bg-primary"
                style={{ height: `${(count / max) * 100}%` }}
              />
            ) : (
              <div className="h-px w-full max-w-8 bg-border" />
            )}
            <span
              className={cn(
                'text-xs whitespace-nowrap tabular-nums text-muted-foreground',
                !showLabel && 'invisible',
              )}
            >
              {label}
            </span>
          </div>
        )
      })}
    </div>
  )
}

function TopCard({ title, group }: { title: string; group: TopGroup | null }) {
  return (
    <div className="space-y-1 border-t pt-3">
      <h2 className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
        {title}
      </h2>
      <div>
        {group ? (
          <>
            <p className="text-lg font-semibold">{group.label}</p>
            <p className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
              avg <GrapeScore value={group.avg.toFixed(1)} /> over {group.count}{' '}
              {group.count === 1 ? 'tasting' : 'tastings'}
            </p>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">Not enough data yet</p>
        )}
      </div>
    </div>
  )
}
