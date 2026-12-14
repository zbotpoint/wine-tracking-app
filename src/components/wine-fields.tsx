import { Fragment, useEffect, useState, type ReactNode } from 'react'
import { Controller, type UseFormReturn } from 'react-hook-form'
import { useQuery } from '@tanstack/react-query'
import { Pencil, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { AddFieldButton, FieldSection } from '@/components/form-section'
import { EditableText } from '@/components/editable-text'
import { SuggestInput } from '@/components/suggest-input'
import { FieldError } from '@/components/field-error'
import {
  countriesQuery,
  regionsQuery,
  subregionsQuery,
  varietalsQuery,
} from '@/lib/queries/lookups'
import { winesQuery } from '@/lib/queries/wines'
import { ColourGlass } from '@/components/wine-bits'
import { COLOURS, COLOUR_LABELS, countryFlag } from '@/lib/labels'
import { cn } from '@/lib/utils'
import type { WineFormValues } from '@/lib/schemas/wine'

const CURRENT_YEAR = new Date().getFullYear()
// This year and the two before it are buttons; anything older is picked
// from a full list behind an "Older" button.
const RECENT_VINTAGES = Array.from({ length: 3 }, (_, i) => CURRENT_YEAR - i)
const OLDEST_RECENT_VINTAGE = CURRENT_YEAR - 2
const OLDER_VINTAGES = Array.from({ length: OLDEST_RECENT_VINTAGE - 1980 }, (_, i) =>
  String(OLDEST_RECENT_VINTAGE - 1 - i),
)

function vintageButtonClass(selected: boolean) {
  return cn(
    'flex h-9 items-center rounded-md px-3 text-sm font-medium tabular-nums transition-colors',
    selected
      ? 'glass-accent text-primary-foreground'
      : 'text-muted-foreground hover:bg-accent hover:text-foreground',
  )
}

type Section =
  | 'colour'
  | 'vintage'
  | 'varietals'
  | 'country'
  | 'region'
  | 'subregion'
  | 'producer'

export function WineFields({ form }: { form: UseFormReturn<WineFormValues> }) {
  const { data: countries = [] } = useQuery(countriesQuery)
  const { data: regions = [] } = useQuery(regionsQuery)
  const { data: subregions = [] } = useQuery(subregionsQuery)
  const { data: varietals = [] } = useQuery(varietalsQuery)
  const { data: wines = [] } = useQuery(winesQuery)

  const { control, watch, setValue, getValues, formState } = form
  const errors = formState.errors

  const colour = watch('colour')
  const vintage = watch('vintage')
  const producer = watch('producer')
  const countryCode = watch('countryCode')
  const region = watch('region')
  const subregion = watch('subregion')
  const chosenVarietals = watch('varietals')
  // Fruit wines and ciders list fruit where other wines list grapes.
  const isFruit = colour === 'fruit'

  const [open, setOpen] = useState<Set<Section>>(new Set())
  const [varietalText, setVarietalText] = useState('')
  const [vintageText, setVintageText] = useState('')
  const [countryText, setCountryText] = useState('')
  const [regionText, setRegionText] = useState('')
  const [subregionText, setSubregionText] = useState('')

  // A field with a value (e.g. when editing) opens itself.
  useEffect(() => {
    setOpen((prev) => {
      const next = new Set(prev)
      if (colour) next.add('colour')
      if (vintage != null) next.add('vintage')
      if (producer) next.add('producer')
      if (countryCode) next.add('country')
      if (region) next.add('region')
      if (subregion) next.add('subregion')
      if (chosenVarietals.length > 0) next.add('varietals')
      return next.size === prev.size ? prev : next
    })
  }, [colour, vintage, producer, countryCode, region, subregion, chosenVarietals])

  // Keep type-ahead text in sync when form values change (picks, resets).
  useEffect(() => {
    // The Older picker only holds years older than the buttons.
    setVintageText(vintage != null && vintage < OLDEST_RECENT_VINTAGE ? String(vintage) : '')
  }, [vintage])
  useEffect(() => {
    const country = countries.find((c) => c.code === countryCode)
    setCountryText(country ? `${countryFlag(country.code)} ${country.name}` : '')
  }, [countryCode, countries])
  useEffect(() => {
    setRegionText(region?.name ?? '')
  }, [region])
  useEffect(() => {
    setSubregionText(subregion?.name ?? '')
  }, [subregion])

  function show(section: Section) {
    // Vintage opens prefilled with last year, the most common case.
    if (section === 'vintage' && vintage == null) {
      setValue('vintage', CURRENT_YEAR - 1)
    }
    setOpen((prev) => new Set(prev).add(section))
  }

  function remove(section: Section) {
    setOpen((prev) => {
      const next = new Set(prev)
      next.delete(section)
      if (section === 'country') {
        next.delete('region')
        next.delete('subregion')
      }
      if (section === 'region') next.delete('subregion')
      return next
    })
    switch (section) {
      case 'colour':
        setValue('colour', null)
        break
      case 'vintage':
        setValue('vintage', null)
        break
      case 'producer':
        setValue('producer', '')
        break
      case 'country':
        setValue('countryCode', null)
        setValue('region', null)
        setValue('subregion', null)
        break
      case 'region':
        setValue('region', null)
        setValue('subregion', null)
        break
      case 'subregion':
        setValue('subregion', null)
        break
      case 'varietals':
        setValue('varietals', [])
        break
    }
  }

  const producerSuggestions = [
    ...new Set(wines.map((w) => w.producer).filter((p): p is string => p != null)),
  ]
    .sort()
    .map((p) => ({ value: p, label: p }))

  // Fields render in the order they were added (Sets keep insertion order).
  const sectionFields: Record<Section, ReactNode> = {
    colour: (
      <FieldSection label="Colour" onRemove={() => remove('colour')}>
        <Controller
          control={control}
          name="colour"
          render={({ field }) => (
            <div className="flex flex-wrap gap-1.5">
              {COLOURS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={field.value === c}
                  className={cn(
                    'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                    field.value === c
                      ? 'glass-accent text-primary-foreground'
                      : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                  )}
                  onClick={() => field.onChange(field.value === c ? null : c)}
                >
                  <ColourGlass colour={c} />
                  {COLOUR_LABELS[c]}
                </button>
              ))}
            </div>
          )}
        />
      </FieldSection>
    ),
    vintage: (
      <FieldSection label="Vintage" htmlFor="wine-vintage" onRemove={() => remove('vintage')}>
        <Controller
          control={control}
          name="vintage"
          render={({ field }) => {
            const older = field.value != null && field.value < OLDEST_RECENT_VINTAGE
            return (
              <div className="flex flex-wrap gap-2">
                {RECENT_VINTAGES.map((year) => (
                  <button
                    key={year}
                    type="button"
                    aria-pressed={field.value === year}
                    className={vintageButtonClass(field.value === year)}
                    onClick={() => field.onChange(year)}
                  >
                    {year}
                  </button>
                ))}
                <SuggestInput
                  id="wine-vintage"
                  label="Vintage"
                  text={vintageText}
                  onTextChange={setVintageText}
                  inputMode="numeric"
                  placeholder={`1980–${OLDEST_RECENT_VINTAGE - 1}`}
                  matchOnly
                  suggestions={OLDER_VINTAGES.map((y) => ({ value: y, label: y }))}
                  onPick={(s) => field.onChange(Number(s.value))}
                  triggerClassName={vintageButtonClass(older)}
                  triggerContent={
                    older ? (
                      <span className="flex items-center gap-1.5">
                        {field.value}
                        <Pencil className="size-3.5" aria-hidden />
                      </span>
                    ) : (
                      'Older'
                    )
                  }
                />
              </div>
            )
          }}
        />
        <FieldError message={errors.vintage?.message} />
      </FieldSection>
    ),
    varietals: (
      <FieldSection label={isFruit ? 'Fruit' : 'Grape varietals'} onRemove={() => remove('varietals')}>
        <Controller
          control={control}
          name="varietals"
          render={({ field }) => {
            const chosen = field.value
            const chosenNames = new Set(chosen.map((v) => v.name.toLowerCase()))
            return (
              <div className="space-y-2">
                <SuggestInput
                  id="wine-varietals"
                  // Left empty: go back to its + button.
                  onDone={() => {
                    if (getValues('varietals').length === 0) remove('varietals')
                  }}
                  displayValue={chosen.map((c) => c.name).join(', ')}
                  label={isFruit ? 'Fruit' : 'Grape varietals'}
                  autoFocus={chosen.length === 0}
                  text={varietalText}
                  onTextChange={setVarietalText}
                  placeholder={isFruit ? 'Type a fruit…' : 'Type a varietal…'}
                  suggestions={varietals
                    .filter((v) => v.kind === (isFruit ? 'fruit' : 'grape'))
                    .filter((v) => !chosenNames.has(v.name.toLowerCase()))
                    .map((v) => ({ value: v.id, label: v.name }))}
                  onPick={(s) => {
                    field.onChange([...chosen, { id: s.value, name: s.label }])
                    setVarietalText('')
                  }}
                  onCreate={(name) => {
                    if (!chosenNames.has(name.toLowerCase())) {
                      field.onChange([...chosen, { id: null, name }])
                    }
                    setVarietalText('')
                  }}
                >
                  {chosen.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {chosen.map((varietal) => (
                        <Badge key={varietal.id ?? varietal.name}>
                          {varietal.name}
                          <button
                            type="button"
                            aria-label={`Remove ${varietal.name}`}
                            className="ml-0.5 opacity-70 hover:opacity-100"
                            onClick={() =>
                              field.onChange(chosen.filter((v) => v !== varietal))
                            }
                          >
                            <X className="size-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                </SuggestInput>
              </div>
            )
          }}
        />
      </FieldSection>
    ),
    country: (
      <FieldSection label="Country" htmlFor="wine-country" onRemove={() => remove('country')}>
        <Controller
          control={control}
          name="countryCode"
          render={({ field }) => (
            <SuggestInput
              id="wine-country"
              // Left empty: go back to its + button.
              onDone={() => {
                if (!getValues('countryCode')) remove('country')
              }}
              label="Country"
              autoFocus={countryCode == null}
              text={countryText}
              onTextChange={setCountryText}
              placeholder="Search countries…"
              matchOnly
              suggestions={countries.map((c) => ({
                value: c.code,
                label: `${countryFlag(c.code)} ${c.name}`,
              }))}
              onPick={(s) => {
                if (s.value !== field.value) {
                  field.onChange(s.value)
                  setValue('region', null)
                  setValue('subregion', null)
                }
              }}
            />
          )}
        />
      </FieldSection>
    ),
    region: (
      <FieldSection
        label="Region"
        htmlFor="wine-region"
        hint="The broad region — the province, state, etc."
        onRemove={() => remove('region')}
      >
        <Controller
          control={control}
          name="region"
          render={({ field }) => (
            <SuggestInput
              id="wine-region"
              // Left empty: go back to its + button.
              onDone={() => {
                if (!getValues('region')) remove('region')
              }}
              label="Region"
              autoFocus={region == null}
              text={regionText}
              onTextChange={setRegionText}
              placeholder="Search or add a region…"
              commitOnBlur
              suggestions={regions
                .filter((r) => r.country_code === countryCode)
                .map((r) => ({ value: r.id, label: r.name }))}
              onPick={(s) => {
                if (s.value !== field.value?.id) {
                  field.onChange({ id: s.value, name: s.label })
                  setValue('subregion', null)
                }
              }}
              onCreate={(name) => {
                field.onChange({ id: null, name })
                setValue('subregion', null)
              }}
            />
          )}
        />
        <FieldError message={errors.region?.message} />
      </FieldSection>
    ),
    subregion: (
      <FieldSection
        label="Subregion"
        htmlFor="wine-subregion"
        hint="The most specific area the label names — “Twenty Mile Bench” if it says so, “Niagara Peninsula” if that’s all it gives you."
        onRemove={() => remove('subregion')}
      >
        <Controller
          control={control}
          name="subregion"
          render={({ field }) => (
            <SuggestInput
              id="wine-subregion"
              // Left empty: go back to its + button.
              onDone={() => {
                if (!getValues('subregion')) remove('subregion')
              }}
              label="Subregion"
              autoFocus={subregion == null}
              text={subregionText}
              onTextChange={setSubregionText}
              placeholder="Search or add a subregion…"
              commitOnBlur
              suggestions={subregions
                .filter((s) => s.region_id === region?.id)
                .map((s) => ({ value: s.id, label: s.name }))}
              onPick={(s) => field.onChange({ id: s.value, name: s.label })}
              onCreate={(name) => field.onChange({ id: null, name })}
            />
          )}
        />
        <FieldError message={errors.subregion?.message} />
      </FieldSection>
    ),
    producer: (
      <FieldSection
        label="Vineyard / producer"
        htmlFor="wine-producer"
        onRemove={() => remove('producer')}
      >
        <SuggestInput
          id="wine-producer"
          // Left empty: go back to its + button.
          onDone={() => {
            if (!getValues('producer').trim()) remove('producer')
          }}
          label="Producer"
          autoFocus={!producer}
          text={producer}
          onTextChange={(text) => setValue('producer', text)}
          placeholder="Producer…"
          suggestions={producerSuggestions}
          onPick={(s) => setValue('producer', s.value)}
          onCreate={(name) => setValue('producer', name)}
        />
      </FieldSection>
    ),
  }

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="wine-name">Wine name</Label>
        <Controller
          control={control}
          name="name"
          render={({ field }) => (
            <EditableText
              id="wine-name"
              label="Wine name"
              placeholder="e.g. Estate High Altitude Malbec"
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
        <p className="text-xs text-muted-foreground">
          The name on the label — not the producer or the year.
        </p>
        <FieldError message={errors.name?.message} />
      </div>

      {[...open].map((section) => (
        <Fragment key={section}>{sectionFields[section]}</Fragment>
      ))}

      <div className="flex flex-wrap gap-2">
        {!open.has('colour') && <AddFieldButton label="Colour" onClick={() => show('colour')} />}
        {!open.has('vintage') && (
          <AddFieldButton label="Vintage" onClick={() => show('vintage')} />
        )}
        {!open.has('varietals') && (
          <AddFieldButton label={isFruit ? 'Fruit' : 'Varietal'} onClick={() => show('varietals')} />
        )}
        {!open.has('country') && (
          <AddFieldButton label="Country" onClick={() => show('country')} />
        )}
        {open.has('country') && countryCode && !open.has('region') && (
          <AddFieldButton label="Region" onClick={() => show('region')} />
        )}
        {open.has('region') && region && !open.has('subregion') && (
          <AddFieldButton label="Subregion" onClick={() => show('subregion')} />
        )}
        {!open.has('producer') && (
          <AddFieldButton label="Producer" onClick={() => show('producer')} />
        )}
      </div>
    </div>
  )
}
