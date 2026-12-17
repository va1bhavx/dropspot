import { saveToAccount } from "./account-sync"
import { favouriteVibesStore } from "./local-data"
import type { Place } from "./places"

export function setFavouriteVibes(favouriteVibes: string[]) {
  favouriteVibesStore.set(favouriteVibes)
  saveToAccount({ type: "set-favourite-vibes", favouriteVibes })
}

/** Puts places with the most favourite vibes first, and keeps the order otherwise. */
export function sortByFavouriteVibes(
  places: Place[],
  favouriteVibes: string[]
) {
  const countMatches = (place: Place) =>
    place.vibes.filter((vibe) => favouriteVibes.includes(vibe)).length

  return places.toSorted((a, b) => countMatches(b) - countMatches(a))
}
