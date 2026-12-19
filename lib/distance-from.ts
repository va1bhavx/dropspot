import { createBrowserStore } from "./browser-store"
import { requestCurrentLocation } from "./current-location"

// Whether distances are measured from home or from where the person is.
// It isn't personal, so it isn't part of `local-data.ts`.

export type DistanceFrom = "home" | "here"

export const distanceFromStore = createBrowserStore<DistanceFrom>(
  "dropspot-distance-from",
  "home",
  (data): data is DistanceFrom => data === "home" || data === "here"
)

export function setDistanceFrom(distanceFrom: DistanceFrom) {
  distanceFromStore.set(distanceFrom)
}

/** Asks for the person's location, then measures from there if it worked. */
export async function measureFromHere() {
  const status = await requestCurrentLocation()
  setDistanceFrom(status === "on" ? "here" : "home")
  return status
}
