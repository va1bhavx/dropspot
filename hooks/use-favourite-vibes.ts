import { favouriteVibesStore } from "@/lib/favourite-vibes"
import { useSyncExternalStore } from "react"

/** The vibes the user picked on their profile. */
export function useFavouriteVibes() {
  return useSyncExternalStore(
    favouriteVibesStore.subscribe,
    favouriteVibesStore.get,
    () => favouriteVibesStore.emptyValue
  )
}
