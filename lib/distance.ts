export interface Coordinates {
  lat: number
  lng: number
}

const EARTH_RADIUS_KM = 6371
/** Further than this, the person is in another city */
export const FAR_AWAY_KM = 100

/**
 * Rounds to 3 decimal places, about 100 m. Enough to measure distances,
 * without pinpointing someone's front door.
 */
export function roundToAbout100m({ lat, lng }: Coordinates): Coordinates {
  const round = (value: number) => Math.round(value * 1000) / 1000
  return { lat: round(lat), lng: round(lng) }
}

const toRadians = (degrees: number) => (degrees * Math.PI) / 180

/**
 * The straight-line distance between two points, in km. Uses the haversine
 * formula, which measures across the curve of the Earth.
 */
export function getDistanceKm(from: Coordinates, to: Coordinates) {
  const latChange = toRadians(to.lat - from.lat)
  const lngChange = toRadians(to.lng - from.lng)
  const a =
    Math.sin(latChange / 2) ** 2 +
    Math.cos(toRadians(from.lat)) *
      Math.cos(toRadians(to.lat)) *
      Math.sin(lngChange / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a))
}

/** "650 m", "2.4 km" or "12 km" */
export function formatDistance(km: number) {
  const metres = Math.round((km * 1000) / 50) * 50
  if (metres < 1000) return `${Math.max(metres, 50)} m`
  // Rounded first, so 9.96 km shows as "10 km", not "10.0 km"
  const tenths = Math.round(km * 10) / 10
  if (tenths < 10) return `${tenths.toFixed(1)} km`
  return `${Math.round(km)} km`
}
