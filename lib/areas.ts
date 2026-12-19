import { FAR_AWAY_KM, getDistanceKm, type Coordinates } from "./distance"
import type { Place } from "./places"

export interface AreaCentre extends Coordinates {
  name: string
}

/** Each area that has places, placed at the middle of its places, A to Z. */
export function getAreaCentres(places: Place[]): AreaCentre[] {
  const placesByArea = new Map<string, Place[]>()
  for (const place of places) {
    placesByArea.set(place.area, [
      ...(placesByArea.get(place.area) ?? []),
      place,
    ])
  }

  const average = (values: number[]) =>
    values.reduce((sum, value) => sum + value, 0) / values.length

  return [...placesByArea]
    .map(([name, areaPlaces]) => ({
      name,
      lat: average(areaPlaces.map((place) => place.lat)),
      lng: average(areaPlaces.map((place) => place.lng)),
    }))
    .toSorted((a, b) => a.name.localeCompare(b.name))
}

/** The name of the area whose places are closest, or null if none are near. */
export function getNearestAreaName(position: Coordinates, places: Place[]) {
  const nearest = places
    .map((place) => ({ place, km: getDistanceKm(position, place) }))
    .toSorted((a, b) => a.km - b.km)[0]
  return nearest && nearest.km < FAR_AWAY_KM ? nearest.place.area : null
}
