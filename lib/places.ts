import mockPlaces from "@/data/mock-places.json"
import { VIBE_FILTERS, type VibeFilter } from "@/data/place-filters"

export interface Place {
  id: string
  name: string
  area: string
  type: string
  emoji: string
  lat: number
  lng: number
  priceLevel: number
  vibes: string[]
  description: string
  mustTry: string[]
  bestTime: string
  tip: string
}

export interface PlaceFilters {
  search: string
  vibe: VibeFilter
}

// Our own picks, shown on Explore. TODO: load them from the database
export const PLACES: Place[] = mockPlaces

/** Ignores case and accents, so "concu" finds "Conçu". */
function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
}

export function getVibeLabel(vibe: string) {
  return VIBE_FILTERS.find((filter) => filter.value === vibe)?.label ?? vibe
}

export function getPlace(id: string | null): Place | null {
  return PLACES.find((place) => place.id === id) ?? null
}

/** Keeps the order of the ids and skips any that no longer exist. */
export function getPlaces(ids: string[]): Place[] {
  return ids.map(getPlace).filter((place) => place !== null)
}

export function filterPlaces({ search, vibe }: PlaceFilters): Place[] {
  const searchText = normalize(search.trim())

  return PLACES.filter((place) => {
    const matchesVibe = vibe === "all" || place.vibes.includes(vibe)
    const searchable = [place.name, place.area, place.type, ...place.mustTry]
    const matchesSearch = normalize(searchable.join(" ")).includes(searchText)
    return matchesVibe && matchesSearch
  })
}

export function formatPrice(priceLevel: number) {
  return "₹".repeat(priceLevel)
}

export function getGoogleMapsUrl(place: Place) {
  const query = `${place.name}, ${place.area}, Hyderabad`
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
}
