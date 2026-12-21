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
  /** Famous places nearby, which people already know, as the team typed them */
  nearbyPlaces?: string[]
  /** Help with spotting it once they're there */
  howToFind?: string
  /** Its Google Maps link, only when Google doesn't find it by name */
  mapsLink?: string
  /** When the team last checked it, or empty if nobody has yet */
  checkedAt?: string | null
  /** A place this person added themselves, which only they can see */
  isOwn?: boolean
  /** The Reel or post someone added their own place from */
  sourceLink?: string | null
}

/** Where the map and the home picker start */
export const HYDERABAD_CENTER = { lat: 17.4156, lng: 78.4483 }

export interface PlaceFilters {
  search: string
  vibe: VibeFilter
}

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

export function findPlace(places: Place[], id: string | null) {
  return places.find((place) => place.id === id) ?? null
}

/** Keeps the order of the ids and skips any that no longer exist. */
export function findPlaces(places: Place[], ids: string[]) {
  return ids
    .map((id) => findPlace(places, id))
    .filter((place) => place !== null)
}

export function filterPlaces(
  places: Place[],
  { search, vibe }: PlaceFilters
): Place[] {
  const searchText = normalize(search.trim())

  return places.filter((place) => {
    const matchesVibe = vibe === "all" || place.vibes.includes(vibe)
    const searchable = [
      place.name,
      place.area,
      place.type,
      ...place.mustTry,
      ...(place.nearbyPlaces ?? []),
    ]
    const matchesSearch = normalize(searchable.join(" ")).includes(searchText)
    return matchesVibe && matchesSearch
  })
}

export function formatPrice(priceLevel: number) {
  return "₹".repeat(priceLevel)
}

/** "Banjara Hills · Cafe · ₹₹", leaving out anything we don't know. */
export function getPlaceSummary(place: Place) {
  return [place.area, place.type, formatPrice(place.priceLevel)]
    .filter(Boolean)
    .join(" · ")
}

function getMapsQuery(place: Place) {
  // Google Maps may not know someone's own place, or finds the wrong one when
  // the team added a link, so use the exact pin
  if (place.isOwn || place.mapsLink) return `${place.lat},${place.lng}`
  return encodeURIComponent(`${place.name}, ${place.area}, Hyderabad`)
}

/** Google Maps at an exact pin, for places it may not know by name. */
export function getPinMapsUrl({ lat, lng }: { lat: number; lng: number }) {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
}

/** Whether a link opens Google Maps, and not some other website. */
export function isGoogleMapsLink(link: string) {
  if (!URL.canParse(link)) return false
  const { protocol, hostname, pathname } = new URL(link)
  if (protocol !== "https:") return false
  if (hostname === "maps.app.goo.gl") return true
  if (hostname === "goo.gl") return pathname.startsWith("/maps/")
  // google.com, www.google.co.in and maps.google.com
  if (!/^(www\.|maps\.)?google\.(com|co\.in)$/.test(hostname)) return false
  return hostname.startsWith("maps.") || pathname.startsWith("/maps")
}

export function getGoogleMapsUrl(place: Place) {
  if (place.mapsLink) return place.mapsLink
  return `https://www.google.com/maps/search/?api=1&query=${getMapsQuery(place)}`
}

/** Google Maps' route from a point to the place. A free link, with no API. */
export function getDirectionsUrl(
  from: { lat: number; lng: number },
  place: Place
) {
  return `https://www.google.com/maps/dir/?api=1&origin=${from.lat.toFixed(5)},${from.lng.toFixed(5)}&destination=${getMapsQuery(place)}`
}
