import {
  getCurrentLocation,
  LOCATION_OFF,
  subscribeToCurrentLocation,
} from "@/lib/current-location"
import { useSyncExternalStore } from "react"

/** Where the person is, once they've tapped "Use my location". */
export function useCurrentLocation() {
  return useSyncExternalStore(
    subscribeToCurrentLocation,
    getCurrentLocation,
    () => LOCATION_OFF
  )
}
