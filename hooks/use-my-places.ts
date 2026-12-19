import { myPlacesStore } from "@/lib/local-data"
import { useSyncExternalStore } from "react"

/** The places this person added themselves. */
export function useMyPlaces() {
  return useSyncExternalStore(
    myPlacesStore.subscribe,
    myPlacesStore.get,
    () => myPlacesStore.emptyValue
  )
}
