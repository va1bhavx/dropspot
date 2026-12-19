import { homeStore } from "@/lib/local-data"
import { useSyncExternalStore } from "react"

/** The home the person set on their profile, or null. */
export function useHomeLocation() {
  return useSyncExternalStore(
    homeStore.subscribe,
    homeStore.get,
    () => homeStore.emptyValue
  )
}
