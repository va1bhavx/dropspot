import mockData from "@/data/mock-places.json"
import {
  VIBE_FILTERS,
  type SourceFilter,
  type VibeFilter,
} from "@/data/place-filters"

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
  featured: boolean
  saved: boolean
  visited: boolean
}

export interface PlaceFilters {
  search: string
  vibe: VibeFilter
  source: SourceFilter
}

// TODO: load places and the user's saved spots from the database
const PLACES: Place[] = mockData.places.map((place) => {
  const savedSpot = mockData.savedSpots.find(
    (spot) => spot.placeId === place.id
  )
  return {
    ...place,
    saved: savedSpot !== undefined,
    visited: savedSpot?.visited ?? false,
  }
})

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

export function filterPlaces({ search, vibe, source }: PlaceFilters): Place[] {
  const searchText = normalize(search.trim())

  return PLACES.filter((place) => {
    const matchesVibe = vibe === "all" || place.vibes.includes(vibe)
    const matchesSource = source === "all" || place[source]
    const searchable = [place.name, place.area, place.type, ...place.mustTry]
    const matchesSearch = normalize(searchable.join(" ")).includes(searchText)
    return matchesVibe && matchesSource && matchesSearch
  })
}

export function formatPrice(priceLevel: number) {
  return "₹".repeat(priceLevel)
}

export function getGoogleMapsUrl(place: Place) {
  const query = `${place.name}, ${place.area}, Hyderabad`
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
}
