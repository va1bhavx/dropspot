import type { Coordinates } from "./distance"
import { FAR_AWAY_KM, getDistanceKm } from "./distance"

/** Six decimal places are about 10 cm, more than anyone needs. */
export function roundPin({ lat, lng }: Coordinates): Coordinates {
  return { lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) }
}

function parseNumber(text: string, limit: number) {
  const trimmed = text.trim()
  // Number("") is 0, and Number("1e1") is 10
  if (!/^[+-]?\d+(\.\d+)?$/.test(trimmed)) return null
  const value = Number(trimmed)
  return Math.abs(value) <= limit ? value : null
}

/** A position from two typed numbers, or null if either isn't one. */
export function parseCoordinates(lat: string, lng: string): Coordinates | null {
  const latValue = parseNumber(lat, 90)
  const lngValue = parseNumber(lng, 180)
  if (latValue === null || lngValue === null) return null
  return { lat: latValue, lng: lngValue }
}

/** Reads "17.3616, 78.4747", as Google Maps copies it. */
export function parseCoordinatePair(text: string) {
  const parts = text
    .trim()
    .replace(/^\(|\)$/g, "")
    .split(/\s*,\s*|\s+/)
  return parts.length === 2 ? parseCoordinates(parts[0], parts[1]) : null
}

/** Usually means latitude and longitude were swapped. */
export function isFarFromCity(position: Coordinates, center: Coordinates) {
  return getDistanceKm(position, center) > FAR_AWAY_KM
}
