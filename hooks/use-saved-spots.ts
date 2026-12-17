import { savedSpotsStore } from "@/lib/saved-spots"
import { useSyncExternalStore } from "react"

/** The user's saved spots and lists. Change them with `lib/saved-spots.ts`. */
export function useSavedSpots() {
  return useSyncExternalStore(
    savedSpotsStore.subscribe,
    savedSpotsStore.get,
    () => savedSpotsStore.emptyValue
  )
}
