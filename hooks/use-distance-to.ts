import { FAR_AWAY_KM, formatDistance, getDistanceKm } from "@/lib/distance"
import type { Place } from "@/lib/places"
import { useDistanceFrom } from "./use-distance-from"

/** How far a place is from home or from the person, or null if neither is known. */
export function useDistanceTo(place: Place) {
  const origin = useDistanceFrom()
  if (!origin) return null

  const km = getDistanceKm(origin.position, place)
  return {
    /** "2.4 km", or "about 2.4 km" when the location is rough */
    text: `${origin.isApproximate ? "about " : ""}${formatDistance(km)}`,
    from: origin.kind,
    isFarAway: km > FAR_AWAY_KM,
  }
}
