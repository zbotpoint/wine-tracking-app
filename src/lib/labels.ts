import type { Enums } from '@/types/database.types'

export const COLOUR_LABELS: Record<Enums<'wine_colour'>, string> = {
  red: 'Red',
  white: 'White',
  rose: 'Rosé',
  orange: 'Orange',
  sparkling: 'Sparkling',
  fortified: 'Fortified',
  dessert: 'Dessert',
  rice: 'Rice',
  fruit: 'Fruit/Cider',
}

// The canonical wine-colour palette, used everywhere a coloured glass renders.
export const COLOUR_TEXT_CLASSES: Record<Enums<'wine_colour'>, string> = {
  red: 'text-[#B23A3F]',
  white: 'text-[#DED4AB]',
  rose: 'text-[#FD96A9]',
  orange: 'text-[#FF7950]',
  sparkling: 'text-[#F2C744]',
  fortified: 'text-[#9A6A8E]',
  dessert: 'text-[#DCEDFF]',
  rice: 'text-[#F4F1E6]',
  fruit: 'text-[#B8C94A]',
}

// The same palette as raw hex, for inline styles (gradients, tinted lines).
// Keep in step with COLOUR_TEXT_CLASSES above.
export const COLOUR_HEX: Record<Enums<'wine_colour'>, string> = {
  red: '#B23A3F',
  white: '#DED4AB',
  rose: '#FD96A9',
  orange: '#FF7950',
  sparkling: '#F2C744',
  fortified: '#9A6A8E',
  dessert: '#DCEDFF',
  rice: '#F4F1E6',
  fruit: '#B8C94A',
}

export const VESSEL_LABELS: Record<Enums<'vessel_type'>, string> = {
  glass: 'Glass',
  bottle: 'Bottle',
  sampler: 'Sampler',
  cup: 'Cup',
  other: 'Other',
}

export const TEMP_LABELS: Record<Enums<'serving_temp'>, string> = {
  cool: 'Cool',
  ambient: 'Ambient',
  hot: 'Hot',
  freezing: 'Freezing',
  on_ice: 'On ice',
}

export const COLOURS = Object.keys(COLOUR_LABELS) as Enums<'wine_colour'>[]
export const VESSELS = Object.keys(VESSEL_LABELS) as Enums<'vessel_type'>[]
export const TEMPS = Object.keys(TEMP_LABELS) as Enums<'serving_temp'>[]

export const CURRENCIES = ['CAD', 'USD', 'EUR', 'GBP', 'MXN', 'ARS', 'BRL', 'JPY', 'CHF'] as const

export function formatCountry(country: { code: string; name: string } | null): string | null {
  return country ? `${country.name} ${countryFlag(country.code)}` : null
}

export function countryFlag(code: string): string {
  return String.fromCodePoint(
    ...[...code.toUpperCase()].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65),
  )
}

export function formatWineTitle(wine: { name: string; vintage: number | null }) {
  return wine.vintage ? `${wine.name} ${wine.vintage}` : wine.name
}

export function formatPrice(price: number | null, currency: string | null) {
  if (price == null) return null
  if (!currency) return price.toFixed(2)
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(price)
  } catch {
    return `${price.toFixed(2)} ${currency}`
  }
}
