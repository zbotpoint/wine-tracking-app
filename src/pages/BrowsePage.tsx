import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { ListFilter, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { FilterSelect } from '@/components/filter-select'
import {
  ColourGlass,
  FlavourBadge,
  GlassIcon,
  GrapeIcon,
  GrapeRow,
} from '@/components/wine-bits'
import { useUserId } from '@/lib/auth'
import { formatRelativeDate } from '@/lib/dates'
import {
  COLOUR_HEX,
  COLOUR_LABELS,
  COLOUR_TEXT_CLASSES,
  COLOURS,
  countryFlag,
  formatCountry,
} from '@/lib/labels'
import { signedUrlsQuery } from '@/lib/photos'
import { getRatingScale } from '@/lib/preferences'
import { countriesQuery, regionsQuery, varietalsQuery } from '@/lib/queries/lookups'
import { tastingsQuery, type TastingWithWine, type WineWithRefs } from '@/lib/queries/tastings'
import {
  DEFAULT_FILTERS,
  filtersToParams,
  parseFilters,
  type BrowseFilters,
} from '@/lib/schemas/filters'
import { cn } from '@/lib/utils'

const MIN_RATINGS = [6, 7, 8, 9]

function wineMatches(wine: WineWithRefs, filters: BrowseFilters, q: string) {
  if (filters.colour && wine.colour !== filters.colour) return false
  if (filters.country && wine.country_code !== filters.country) return false
  if (filters.region && wine.region_id !== filters.region) return false
  if (filters.varietal && !wine.wine_varietals.some((wv) => wv.varietal.id === filters.varietal)) {
    return false
  }
  if (q && !`${wine.name} ${wine.producer ?? ''}`.toLowerCase().includes(q)) return false
  return true
}

export function BrowsePage() {
  const userId = useUserId()
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = useMemo(() => parseFilters(searchParams), [searchParams])
  const [searchOpen, setSearchOpen] = useState(filters.q !== '')

  const { data: tastings, isPending } = useQuery(tastingsQuery)
  const { data: countries = [] } = useQuery(countriesQuery)
  const { data: regions = [] } = useQuery(regionsQuery)
  const { data: varietals = [] } = useQuery(varietalsQuery)

  function update(partial: Partial<BrowseFilters>) {
    setSearchParams(filtersToParams({ ...filters, ...partial }), { replace: true })
  }

  const ownerId =
    filters.owner === 'me'
      ? userId
      : filters.owner === 'all' || filters.owner === 'others'
        ? null
        : filters.owner
  const q = filters.q.trim().toLowerCase()

  const filtered = useMemo(() => {
    if (!tastings) return []
    return tastings.filter((t) => {
      if (ownerId && t.user_id !== ownerId) return false
      if (filters.owner === 'others' && t.user_id === userId) return false
      if (filters.minRating && (t.rating == null || t.rating < filters.minRating)) return false
      return wineMatches(t.wine, filters, q)
    })
  }, [tastings, filters, ownerId, userId, q])

  const photoPaths = useMemo(
    () => [...new Set(filtered.map((t) => t.photo_path).filter((p): p is string => p != null))],
    [filtered],
  )
  const { data: photoUrls = {} } = useQuery(signedUrlsQuery(photoPaths))

  const activeFilterCount = [
    filters.colour,
    filters.country,
    filters.region,
    filters.varietal,
    filters.minRating,
  ].filter((value) => value != null).length

  // Filters only offer values that actually appear in the logged wines —
  // there's no point scrolling past 40 countries to reach the six in use.
  const used = useMemo(() => {
    const wines = (tastings ?? []).map((t) => t.wine)
    return {
      colours: new Set(wines.map((w) => w.colour).filter(Boolean)),
      countries: new Set(wines.map((w) => w.country_code).filter(Boolean)),
      regions: new Set(wines.map((w) => w.region_id).filter(Boolean)),
      varietals: new Set(wines.flatMap((w) => w.wine_varietals.map((wv) => wv.varietal.id))),
    }
  }, [tastings])

  const countryOptions = countries
    .filter((c) => used.countries.has(c.code))
    .map((country) => ({
      value: country.code,
      label: `${country.name} ${countryFlag(country.code)}`,
    }))

  const regionOptions = regions
    .filter((r) => used.regions.has(r.id))
    .filter((r) => !filters.country || r.country_code === filters.country)
    .map((region) => ({
      value: region.id,
      label: `${region.name} ${countryFlag(region.country_code)}`,
    }))

  const varietalOptions = varietals
    .filter((v) => used.varietals.has(v.id))
    .map((varietal) => ({ value: varietal.id, label: varietal.name }))

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-4xl font-bold tracking-[-0.04em]">
            {filters.view === 'log' ? 'Log' : 'Wines'}
          </h1>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="size-11"
              aria-label={searchOpen ? 'Close search' : 'Search'}
              aria-expanded={searchOpen}
              onClick={() => {
                if (searchOpen) update({ q: '' })
                setSearchOpen(!searchOpen)
              }}
            >
              {searchOpen ? <X className="size-5" /> : <Search className="size-5" />}
            </Button>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" className="h-9 pr-3.5 pl-3">
                  <ListFilter className="size-4" />
                  Filters
                  {activeFilterCount > 0 && (
                    <span className="flex size-[18px] items-center justify-center rounded-sm bg-foreground text-[11px] font-semibold text-background tabular-nums">
                      {activeFilterCount}
                    </span>
                  )}
                </Button>
              </DialogTrigger>
              {/* Full screen on phones; a centred dialog from `sm` up. */}
              <DialogContent
                aria-describedby={undefined}
                showCloseButton={false}
                className="max-sm:inset-0 max-sm:top-0 max-sm:left-0 max-sm:flex max-sm:h-dvh max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:flex-col max-sm:rounded-none max-sm:px-4 max-sm:pt-(--top-clearance) max-sm:pb-0 max-sm:ring-0 max-sm:data-open:zoom-in-100 max-sm:data-closed:zoom-out-100"
              >
                <DialogHeader className="flex-row items-center justify-between">
                  <DialogTitle className="text-lg">Filters</DialogTitle>
                  <DialogClose asChild>
                    <Button variant="ghost" size="icon" className="-mr-2 size-11" aria-label="Close">
                      <X className="size-5" />
                    </Button>
                  </DialogClose>
                </DialogHeader>
                <div className="flex flex-col border-t">
                  <ChoiceRow
                    label="Colour"
                    anyLabel="Any colour"
                    value={filters.colour}
                    options={COLOURS.map((colour) => ({
                      value: colour,
                      node: <ColourGlass colour={colour} withLabel />,
                    }))}
                    onChange={(colour) => update({ colour })}
                  />
                  <FilterSelect
                    label="Country"
                    anyLabel="Any country"
                    value={filters.country}
                    options={countryOptions}
                    onChange={(country) => update({ country, region: null })}
                  />
                  <FilterSelect
                    label="Region"
                    anyLabel="Any region"
                    value={filters.region}
                    options={regionOptions}
                    onChange={(region) => update({ region })}
                  />
                  <FilterSelect
                    label="Varietal"
                    anyLabel="Any varietal"
                    value={filters.varietal}
                    options={varietalOptions}
                    onChange={(varietal) => update({ varietal })}
                  />
                  <ChoiceRow
                    label="Rating"
                    anyLabel="Any rating"
                    value={filters.minRating}
                    options={MIN_RATINGS.map((rating) => ({
                      value: rating,
                      node: (
                        <span className="inline-flex items-center gap-1">
                          {rating}+ <GrapeIcon className="size-3.5 text-[#8E4585]" />
                        </span>
                      ),
                    }))}
                    onChange={(minRating) => update({ minRating })}
                  />
                </div>
                <DialogFooter className="flex-col sm:flex-col max-sm:-mx-4 max-sm:mt-auto">
                  {activeFilterCount > 0 && (
                    <Button
                      className="h-12 w-full text-base max-sm:rounded-none"
                      onClick={() =>
                        update({
                          colour: DEFAULT_FILTERS.colour,
                          country: DEFAULT_FILTERS.country,
                          region: DEFAULT_FILTERS.region,
                          varietal: DEFAULT_FILTERS.varietal,
                          minRating: DEFAULT_FILTERS.minRating,
                        })
                      }
                    >
                      Clear all
                    </Button>
                  )}
                  <DialogClose asChild>
                    <Button variant="ghost" className="h-12 w-full border-foreground/20 bg-transparent text-base text-foreground hover:bg-accent max-sm:h-auto max-sm:rounded-none max-sm:border-x-0 max-sm:border-b-0 max-sm:pt-4 max-sm:pb-[calc(1rem+env(safe-area-inset-bottom))]">
                      Done
                    </Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="flex gap-5" role="group" aria-label="Whose wines">
          {(
            [
              ['me', 'My wines'],
              ['others', 'Everyone else'],
            ] as const
          ).map(([owner, label]) => (
            <button
              key={owner}
              type="button"
              aria-pressed={filters.owner === owner}
              onClick={() => update({ owner })}
              className={cn(
                'h-9 font-mono text-xs tracking-[0.06em] uppercase transition-colors',
                filters.owner === owner
                  ? 'text-foreground underline decoration-2 underline-offset-[6px]'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {searchOpen && (
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            autoFocus
            value={filters.q}
            onChange={(e) => update({ q: e.target.value })}
            placeholder="Search wines…"
            aria-label="Search wines"
            className="h-11 pl-10"
          />
        </div>
      )}

      {isPending ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-muted-foreground">
            {tastings?.length === 0
              ? 'No wines logged yet. Log your first one!'
              : 'Nothing matches these filters.'}
          </p>
          {tastings?.length === 0 && (
            <Button asChild className="mt-4">
              <Link to="/log">Log a wine</Link>
            </Button>
          )}
        </div>
      ) : filters.view === 'log' ? (
        <TastingFeed tastings={filtered} photoUrls={photoUrls} />
      ) : (
        <WineGrid tastings={filtered} photoUrls={photoUrls} />
      )}
    </div>
  )
}

// A filters-panel row whose options are all visible as buttons. Tapping the
// selected option again clears it, as does "Any".
function ChoiceRow<T extends string | number>({
  label,
  anyLabel,
  value,
  options,
  onChange,
}: {
  label: string
  anyLabel: string
  value: T | null
  options: { value: T; node: ReactNode }[]
  onChange: (value: T | null) => void
}) {
  const choiceClass = (selected: boolean) =>
    cn(
      'flex h-9 items-center rounded-[0.5rem] px-3 text-sm font-medium transition-colors',
      selected
        ? 'wine-accent text-primary-foreground'
        : 'text-muted-foreground hover:bg-accent hover:text-foreground',
    )
  return (
    <div className="space-y-3 border-b py-4" role="group" aria-label={label}>
      <p className="text-base">{label}</p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={value === null}
          className={choiceClass(value === null)}
          onClick={() => onChange(null)}
        >
          {anyLabel}
        </button>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={option.value === value}
            className={choiceClass(option.value === value)}
            onClick={() => onChange(option.value === value ? null : option.value)}
          >
            {option.node}
          </button>
        ))}
      </div>
    </div>
  )
}

// Producer and geography share one interpunct-joined line unless that line
// would truncate, in which case the geography drops to its own line (and the
// interpunct goes away). Measured against an invisible single-line copy.
function OriginLine({ wine }: { wine: WineWithRefs }) {
  const geo = [wine.subregion?.name, wine.region?.name, formatCountry(wine.country)]
    .filter(Boolean)
    .join(', ')
  const producer = wine.producer
  const single = [producer, geo].filter(Boolean).join(' · ')

  const containerRef = useRef<HTMLParagraphElement>(null)
  const measureRef = useRef<HTMLSpanElement>(null)
  const [split, setSplit] = useState(false)

  useLayoutEffect(() => {
    const container = containerRef.current
    const measure = measureRef.current
    if (!container || !measure) return
    const update = () => setSplit(measure.scrollWidth > container.clientWidth)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(container)
    return () => observer.disconnect()
  }, [single])

  if (!single) return null
  return (
    // overflow-hidden: the invisible measuring copy is wider than the line by
    // design and would otherwise widen the page.
    <p
      ref={containerRef}
      className="relative overflow-hidden text-[15px] leading-snug text-muted-foreground"
    >
      <span ref={measureRef} aria-hidden className="invisible absolute whitespace-nowrap">
        {single}
      </span>
      {split && producer && geo ? (
        <>
          <span className="block truncate">{producer}</span>
          <span className="block truncate">{geo}</span>
        </>
      ) : (
        <span className="block truncate">{single}</span>
      )}
    </p>
  )
}

// Small monospaced caps used for metadata lines.
const META_CLASS = 'font-mono text-[11px] leading-4 tracking-[0.08em] text-muted-foreground uppercase'

function TastingFeed({
  tastings,
  photoUrls,
}: {
  tastings: TastingWithWine[]
  photoUrls: Record<string, string>
}) {
  // Read on render: it's changed on the Preferences page, a different route.
  const ratingScale = getRatingScale()
  return (
    <ul className="space-y-14">
      {tastings.map((t) => {
        const photoUrl = t.photo_path ? photoUrls[t.photo_path] : undefined
        const varietals = t.wine.wine_varietals.map((wv) => wv.varietal.name).join(', ')
        const wineHex = t.wine.colour ? COLOUR_HEX[t.wine.colour] : '#A8A29E'
        return (
          <li key={t.id}>
            <Link
              to={`/wines/${t.wine_id}`}
              className={cn(
                'block transition-opacity hover:opacity-90',
                // Without a photo, a thin line in the wine's colour with a
                // faint glow fading down from it, like the form sections.
                !photoUrl && '-mx-4 border-t px-4 pt-5',
              )}
              style={
                photoUrl
                  ? undefined
                  : {
                      borderTopColor: `${wineHex}66`,
                      backgroundImage: `linear-gradient(to bottom, ${wineHex}0d, transparent 7rem)`,
                    }
              }
            >
              {photoUrl && (
                <img
                  src={photoUrl}
                  alt=""
                  className="-mx-4 mb-4 h-72 w-[calc(100%+2rem)] max-w-none object-cover sm:mx-0 sm:w-full sm:rounded-2xl"
                />
              )}
              <div className={cn('flex items-center justify-between gap-3', META_CLASS)}>
                <span className="truncate">
                  {t.profile.display_name} — {formatRelativeDate(t.consumed_on)}
                </span>
                {(t.wine.colour || t.wine.vintage) && (
                  <span className="flex shrink-0 items-center gap-1.5">
                    {t.wine.colour && (
                      <>
                        <GlassIcon
                          className={cn('size-3.5', COLOUR_TEXT_CLASSES[t.wine.colour])}
                        />
                        {COLOUR_LABELS[t.wine.colour]}
                      </>
                    )}
                    {t.wine.colour && t.wine.vintage && ' · '}
                    {t.wine.vintage}
                  </span>
                )}
              </div>
              <h2 className="mt-2.5 text-[30px] leading-[1.1] font-bold tracking-[-0.035em] text-foreground">
                {t.wine.name}
              </h2>
              <div className="mt-1.5 space-y-0.5">
                <OriginLine wine={t.wine} />
                {varietals && (
                  <p className="text-[15px] leading-snug text-muted-foreground">{varietals}</p>
                )}
              </div>
              {t.notes && (
                <p className="mt-4 line-clamp-3 text-base whitespace-pre-wrap text-foreground/90">
                  {t.notes}
                </p>
              )}
              {t.rating != null && (
                <p
                  className="mt-4 flex items-center gap-3.5"
                  aria-label={`Rated ${t.rating} out of 10`}
                >
                  <span
                    aria-hidden
                    className="text-[40px] leading-none font-light tracking-[-0.04em] text-foreground tabular-nums"
                  >
                    {t.rating}
                  </span>
                  {ratingScale === 'grapes' && <GrapeRow rating={t.rating} />}
                </p>
              )}
              {t.tasting_flavours.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {t.tasting_flavours.map((tf) => (
                    <FlavourBadge key={tf.flavour.id} name={tf.flavour.name} />
                  ))}
                </div>
              )}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

function WineGrid({
  tastings,
  photoUrls,
}: {
  tastings: TastingWithWine[]
  photoUrls: Record<string, string>
}) {
  // Group the filtered tastings by wine; a wine shows if any tasting matched.
  const wines = useMemo(() => {
    const byWine = new Map<string, { wine: WineWithRefs; tastings: TastingWithWine[] }>()
    for (const t of tastings) {
      const entry = byWine.get(t.wine_id) ?? { wine: t.wine, tastings: [] }
      entry.tastings.push(t)
      byWine.set(t.wine_id, entry)
    }
    return [...byWine.values()].sort((a, b) => a.wine.name.localeCompare(b.wine.name))
  }, [tastings])

  return (
    <ul className="divide-y border-b">
      {wines.map(({ wine, tastings: wineTastings }) => {
        const ratings = wineTastings
          .map((t) => t.rating)
          .filter((r): r is number => r != null)
        const avg =
          ratings.length > 0 ? ratings.reduce((sum, r) => sum + r, 0) / ratings.length : null
        const latest = wineTastings[0]
        const photoPath = wineTastings.find((t) => t.photo_path && photoUrls[t.photo_path])
          ?.photo_path
        // Keep the detail line short: a blend is just "Blend".
        const varietals =
          wine.wine_varietals.length > 1 ? 'Blend' : wine.wine_varietals[0]?.varietal.name
        return (
          <li key={wine.id}>
            <Link
              to={`/wines/${wine.id}`}
              className="flex items-center gap-3.5 py-4 transition-opacity hover:opacity-90"
            >
              {photoPath ? (
                <img
                  src={photoUrls[photoPath]}
                  alt=""
                  className="size-16 shrink-0 rounded-xl object-cover"
                />
              ) : (
                <span className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-muted">
                  <GlassIcon
                    className={cn(
                      'size-7',
                      wine.colour ? COLOUR_TEXT_CLASSES[wine.colour] : 'text-muted-foreground',
                    )}
                  />
                </span>
              )}
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="truncate text-lg leading-snug font-bold tracking-[-0.02em]">
                  {wine.name}
                </p>
                {/* Producer, the most specific place, then the country's flag.
                    The producer is capped so the place still shows, the place
                    truncates next, and the flag never shrinks. */}
                <p className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
                  {wine.producer && (
                    <span className="max-w-[55%] shrink-0 truncate">{wine.producer}</span>
                  )}
                  {wine.producer && (wine.subregion || wine.region) && (
                    <span className="shrink-0">·</span>
                  )}
                  {(wine.subregion || wine.region) && (
                    <span className="min-w-0 truncate">
                      {(wine.subregion ?? wine.region)!.name}
                    </span>
                  )}
                  {wine.country && (
                    <span className="shrink-0" aria-label={wine.country.name}>
                      {countryFlag(wine.country.code)}
                    </span>
                  )}
                </p>
                <p className={cn('flex items-center gap-1.5', META_CLASS)}>
                  {wine.colour && (
                    <GlassIcon className={cn('size-3', COLOUR_TEXT_CLASSES[wine.colour])} />
                  )}
                  <span className="truncate">
                    {[
                      wine.vintage,
                      varietals,
                      `${wineTastings.length}×`,
                      `last ${formatRelativeDate(latest.consumed_on)}`,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </p>
              </div>
              {avg != null && (
                <span
                  className="flex shrink-0 items-center gap-1 text-2xl font-light tracking-[-0.03em] tabular-nums"
                  aria-label={`Average ${avg.toFixed(1)} out of 10`}
                >
                  {avg.toFixed(1)}
                  <GrapeIcon className="size-3.5 text-[#8E4585]" />
                </span>
              )}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
