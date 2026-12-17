import {
  EMPTY_SAVED_SPOTS,
  getSavedSpots,
  subscribeToSavedSpots,
} from "@/lib/saved-spots"
import { useSyncExternalStore } from "react"

/** The user's saved spots and lists. Change them with `lib/saved-spots.ts`. */
export function useSavedSpots() {
  return useSyncExternalStore(
    subscribeToSavedSpots,
    getSavedSpots,
    () => EMPTY_SAVED_SPOTS
  )
}
