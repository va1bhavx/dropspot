import { ROUGH_ACCURACY_METRES } from "@/lib/current-location"
import { distanceFromStore, type DistanceFrom } from "@/lib/distance-from"
import type { Coordinates } from "@/lib/distance"
import { useSyncExternalStore } from "react"
import { useCurrentLocation } from "./use-current-location"
import { useHomeLocation } from "./use-home-location"

export interface DistanceOrigin {
  kind: DistanceFrom
  position: Coordinates
  /** The browser's location is rough, so distances say "about" */
  isApproximate: boolean
}

/**
 * Where distances are measured from: home or where the person is, as they
 * chose. Falls back to the other one when the choice isn't available.
 */
export function useDistanceFrom(): DistanceOrigin | null {
  const choice = useSyncExternalStore(
    distanceFromStore.subscribe,
    distanceFromStore.get,
    () => distanceFromStore.emptyValue
  )
  const location = useCurrentLocation()
  const home = useHomeLocation()

  const fromHere: DistanceOrigin | null = location.position && {
    kind: "here",
    position: location.position,
    isApproximate: (location.accuracyMetres ?? 0) > ROUGH_ACCURACY_METRES,
  }
  const fromHome: DistanceOrigin | null = home && {
    kind: "home",
    position: home,
    isApproximate: false,
  }

  return choice === "here" ? (fromHere ?? fromHome) : (fromHome ?? fromHere)
}
