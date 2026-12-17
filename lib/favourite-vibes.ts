import { VIBES } from "@/data/place-filters"
import { createBrowserStore } from "./browser-store"
import type { Place } from "./places"

export const MAX_FAVOURITE_VIBES = 3

function isVibeList(data: unknown): data is string[] {
  return (
    Array.isArray(data) &&
    data.every((vibe) => VIBES.some((item) => item.value === vibe))
  )
}

// TODO: save to the user's account once login and the database exist
export const favouriteVibesStore = createBrowserStore<string[]>(
  "dropspot-favourite-vibes",
  [],
  isVibeList
)

/** Puts places with the most favourite vibes first, and keeps the order otherwise. */
export function sortByFavouriteVibes(
  places: Place[],
  favouriteVibes: string[]
) {
  const countMatches = (place: Place) =>
    place.vibes.filter((vibe) => favouriteVibes.includes(vibe)).length

  return places.toSorted((a, b) => countMatches(b) - countMatches(a))
}
