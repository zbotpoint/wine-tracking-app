import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import { Controller, type UseFormReturn } from 'react-hook-form'
import { useQuery } from '@tanstack/react-query'
import { format, parseISO } from 'date-fns'
import { X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { AddFieldButton, FieldSection } from '@/components/form-section'
import { EditableText } from '@/components/editable-text'
import { PhotoInput } from '@/components/photo-input'
import { SuggestInput } from '@/components/suggest-input'
import { GrapeIcon, GrapeScore } from '@/components/wine-bits'
import { FieldError } from '@/components/field-error'
import { ValueDisplay, valueButtonClass } from '@/components/value-display'
import { flavoursQuery } from '@/lib/queries/lookups'
import { CURRENCIES, TEMPS, TEMP_LABELS, VESSELS, VESSEL_LABELS } from '@/lib/labels'
import { cn } from '@/lib/utils'
import type { TastingFieldsValues } from '@/lib/schemas/tasting'

const RATINGS = Array.from({ length: 10 }, (_, i) => i + 1)

type Section = 'vessel' | 'location' | 'photo' | 'temperature' | 'price'

type OccasionFieldsProps = {
  form: UseFormReturn<TastingFieldsValues>
  photo: File | null
  onPhotoChange: (file: File | null) => void
  existingPhotoUrl?: string | null
  removeExisting?: boolean
  onRemoveExistingChange?: (remove: boolean) => void
}

export function OccasionFields({
  form,
  photo,
  onPhotoChange,
  existingPhotoUrl,
  removeExisting = false,
  onRemoveExistingChange,
}: OccasionFieldsProps) {
  const { control, watch, setValue, formState } = form
  const errors = formState.errors

  const vessel = watch('vessel')
  const location = watch('location')
  const servingTemp = watch('servingTemp')
  const price = watch('price')
  const hasPhoto = photo != null || (existingPhotoUrl != null && !removeExisting)

  const [open, setOpen] = useState<Set<Section>>(new Set())
  useEffect(() => {
    setOpen((prev) => {
      const next = new Set(prev)
      if (vessel) next.add('vessel')
      if (location) next.add('location')
      if (servingTemp) next.add('temperature')
      if (hasPhoto) next.add('photo')
      if (price != null) next.add('price')
      return next.size === prev.size ? prev : next
    })
  }, [vessel, location, servingTemp, hasPhoto, price])

  const photoPickerRef = useRef<HTMLInputElement>(null)

  function show(section: Section) {
    setOpen((prev) => new Set(prev).add(section))
  }

  function remove(section: Section) {
    setOpen((prev) => {
      const next = new Set(prev)
      next.delete(section)
      return next
    })
    switch (section) {
      case 'vessel':
        setValue('vessel', null)
        break
      case 'location':
        setValue('location', '')
        break
      case 'temperature':
        setValue('servingTemp', null)
        break
      case 'photo':
        onPhotoChange(null)
        onRemoveExistingChange?.(true)
        break
      case 'price':
        setValue('price', null)
        break
    }
  }

  // Fields render in the order they were added (Sets keep insertion order).
  const sectionFields: Record<Section, ReactNode> = {
    vessel: (
      <FieldSection label="Vessel" onRemove={() => remove('vessel')}>
        <Controller
          control={control}
          name="vessel"
          render={({ field }) => (
            <ToggleGroup
              type="single"
              variant="outline"
              size="sm"
              className="flex-wrap justify-start"
              value={field.value ?? ''}
              onValueChange={(value) => field.onChange(value === '' ? null : value)}
            >
              {VESSELS.map((v) => (
                <ToggleGroupItem key={v} value={v} className="px-3">
                  {VESSEL_LABELS[v]}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          )}
        />
      </FieldSection>
    ),
    location: (
      <FieldSection
        label="Location"
        htmlFor="tasting-location"
        onRemove={() => remove('location')}
      >
        <Controller
          control={control}
          name="location"
          render={({ field }) => (
            <EditableText
              id="tasting-location"
              label="Location"
              autoOpen={!location}
              placeholder="Restaurant, home…"
              value={field.value}
              onChange={field.onChange}
              onBlur={() => {
                field.onBlur()
                // Left empty: go back to its + button.
                if (!field.value.trim()) remove('location')
              }}
            />
          )}
        />
      </FieldSection>
    ),
    photo: (
      <FieldSection label="Photo" onRemove={() => remove('photo')}>
        <PhotoInput
          file={photo}
          onFileChange={onPhotoChange}
          existingUrl={existingPhotoUrl}
          removeExisting={removeExisting}
          onRemoveExistingChange={onRemoveExistingChange}
        />
      </FieldSection>
    ),
    temperature: (
      <FieldSection label="Temperature" onRemove={() => remove('temperature')}>
        <Controller
          control={control}
          name="servingTemp"
          render={({ field }) => (
            <ToggleGroup
              type="single"
              variant="outline"
              size="sm"
              className="flex-wrap justify-start"
              value={field.value ?? ''}
              onValueChange={(value) => field.onChange(value === '' ? null : value)}
            >
              {TEMPS.map((temp) => (
                <ToggleGroupItem key={temp} value={temp} className="px-3">
                  {TEMP_LABELS[temp]}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          )}
        />
      </FieldSection>
    ),
    price: (
      <FieldSection label="Price" htmlFor="tasting-price" onRemove={() => remove('price')}>
        <PriceField form={form} onEmpty={() => remove('price')} />
      </FieldSection>
    ),
  }

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="tasting-date">Date</Label>
        <Controller
          control={control}
          name="consumedOn"
          render={({ field }) => (
            // The native date input sits invisibly over the value so a tap
            // anywhere on it opens the system date picker.
            <div className={cn(valueButtonClass, 'relative')}>
              <ValueDisplay
                value={field.value ? format(parseISO(field.value), 'MMMM d, yyyy') : ''}
                placeholder="Pick a date"
              />
              <input
                id="tasting-date"
                type="date"
                value={field.value}
                onChange={(e) => field.onChange(e.target.value)}
                onBlur={field.onBlur}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
            </div>
          )}
        />
        <FieldError message={errors.consumedOn?.message} />
      </div>

      {[...open].map((section) => (
        <Fragment key={section}>{sectionFields[section]}</Fragment>
      ))}

      <div className="flex flex-wrap gap-2">
        {!open.has('vessel') && <AddFieldButton label="Vessel" onClick={() => show('vessel')} />}
        {!open.has('location') && (
          <AddFieldButton label="Location" onClick={() => show('location')} />
        )}
        {!open.has('photo') && (
          <>
            {/* + Photo opens the photo picker straight away; choosing one
                reveals the Photo field with its preview. */}
            <input
              ref={photoPickerRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const next = e.target.files?.[0] ?? null
                e.target.value = ''
                if (next) onPhotoChange(next)
              }}
            />
            <AddFieldButton label="Photo" onClick={() => photoPickerRef.current?.click()} />
          </>
        )}
        {!open.has('temperature') && (
          <AddFieldButton label="Temperature" onClick={() => show('temperature')} />
        )}
        {!open.has('price') && <AddFieldButton label="Price" onClick={() => show('price')} />}
      </div>
    </div>
  )
}

// Rating, flavours, and notes sit below both form sections.
export function RatingNotesFields({ form }: { form: UseFormReturn<TastingFieldsValues> }) {
  const { control, formState } = form
  const { data: flavours = [] } = useQuery(flavoursQuery)
  const [flavourText, setFlavourText] = useState('')

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <Label>Rating</Label>
        <Controller
          control={control}
          name="rating"
          render={({ field }) => (
            <div className="space-y-1">
              <div className="flex items-center gap-0.5" role="radiogroup" aria-label="Rating">
                {RATINGS.map((rating) => (
                  <button
                    key={rating}
                    type="button"
                    role="radio"
                    aria-checked={field.value === rating}
                    aria-label={`${rating} out of 10`}
                    // Clicking the current rating again clears it.
                    onClick={() => field.onChange(field.value === rating ? null : rating)}
                    className="p-0.5"
                  >
                    <GrapeIcon
                      className={cn(
                        'size-7 transition-colors',
                        field.value != null && rating <= field.value
                          ? 'text-[#8E4585]'
                          : 'text-[#2E2E30]',
                      )}
                    />
                  </button>
                ))}
              </div>
              <p className="text-xs tabular-nums text-muted-foreground">
                {field.value != null ? (
                  <span className="inline-flex items-center">
                    (<GrapeScore value={field.value} className="[&_svg]:size-3" />)
                  </span>
                ) : (
                  '(unrated)'
                )}
              </p>
            </div>
          )}
        />
        <FieldError message={formState.errors.rating?.message} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="tasting-flavours">Flavours</Label>
        <Controller
          control={control}
          name="flavours"
          render={({ field }) => {
            const chosen = field.value
            const chosenNames = new Set(chosen.map((f) => f.name.toLowerCase()))
            return (
              <div className="space-y-2">
                <SuggestInput
                  id="tasting-flavours"
                  displayValue={chosen.map((c) => c.name).join(', ')}
                  label="Flavours"
                  text={flavourText}
                  onTextChange={setFlavourText}
                  placeholder="What did you taste? Cherry, petrol, forest floor…"
                  suggestions={flavours
                    .filter((f) => !chosenNames.has(f.name.toLowerCase()))
                    .map((f) => ({ value: f.id, label: f.name }))}
                  onPick={(s) => {
                    field.onChange([...chosen, { id: s.value, name: s.label }])
                    setFlavourText('')
                  }}
                  onCreate={(name) => {
                    if (!chosenNames.has(name.toLowerCase())) {
                      field.onChange([...chosen, { id: null, name }])
                    }
                    setFlavourText('')
                  }}
                >
                  {chosen.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {chosen.map((flavour) => (
                        <Badge key={flavour.id ?? flavour.name}>
                          {flavour.name}
                          <button
                            type="button"
                            aria-label={`Remove ${flavour.name}`}
                            className="ml-0.5 opacity-70 hover:opacity-100"
                            onClick={() => field.onChange(chosen.filter((f) => f !== flavour))}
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
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="tasting-notes">Notes</Label>
        <Controller
          control={control}
          name="notes"
          render={({ field }) => (
            <EditableText
              multiline
              id="tasting-notes"
              label="Notes"
              placeholder="Aromas, flavours, who you shared it with…"
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
      </div>
    </div>
  )
}

// Stored per tasting (the same wine costs differently at a shop vs a
// restaurant) but rendered inside The Wine section of the form.
export function PriceField({
  form,
  onEmpty,
}: {
  form: UseFormReturn<TastingFieldsValues>
  // Called when the price is left empty, to drop the field again.
  onEmpty: () => void
}) {
  const { control, formState, getValues, setValue } = form
  // Kept as text while editing so "12." isn't rewritten to "12" mid-typing.
  const [text, setText] = useState(() => {
    const price = getValues('price')
    return price == null ? '' : String(price)
  })

  return (
    <div className="flex items-start gap-2">
      <div className="min-w-0 flex-1">
        <EditableText
          id="tasting-price"
          label="Price"
          inputMode="decimal"
          autoOpen={text === ''}
          placeholder="0.00"
          value={text}
          onChange={(next) => {
            setText(next)
            const trimmed = next.trim().replace(',', '.')
            setValue('price', trimmed === '' ? null : Number(trimmed), { shouldValidate: true })
          }}
          onBlur={() => {
            if (text.trim() === '') onEmpty()
          }}
        />
        <FieldError message={formState.errors.price?.message} />
      </div>
      <Controller
        control={control}
        name="currency"
        render={({ field }) => (
          <Select value={field.value ?? 'CAD'} onValueChange={field.onChange}>
            <SelectTrigger size="sm" className="w-24 shrink-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CURRENCIES.map((currency) => (
                <SelectItem key={currency} value={currency}>
                  {currency}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />
    </div>
  )
}
