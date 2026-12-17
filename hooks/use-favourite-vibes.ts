import { favouriteVibesStore } from "@/lib/local-data"
import { useSyncExternalStore } from "react"

/** The vibes the user picked on their profile. */
export function useFavouriteVibes() {
  return useSyncExternalStore(
    favouriteVibesStore.subscribe,
    favouriteVibesStore.get,
    () => favouriteVibesStore.emptyValue
  )
}
