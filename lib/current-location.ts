import type { Coordinates } from "./distance"

// Where the person is right now, kept only in memory while the page is open.
// It's never stored or sent to our server, unless a team member uses it as a
// place's pin with "I'm here now" in the admin.

export type LocationStatus =
  "off" | "asking" | "on" | "refused" | "unavailable" | "timed-out"

export interface CurrentLocation {
  status: LocationStatus
  position: Coordinates | null
  /** How far off the position may be, in metres */
  accuracyMetres: number | null
}

export const LOCATION_OFF: CurrentLocation = {
  status: "off",
  position: null,
  accuracyMetres: null,
}

/** Worse than this, distances are shown as "about" */
export const ROUGH_ACCURACY_METRES = 1000

let current = LOCATION_OFF
const listeners = new Set<() => void>()

function update(next: CurrentLocation) {
  current = next
  listeners.forEach((listener) => listener())
}

export function getCurrentLocation() {
  return current
}

export function subscribeToCurrentLocation(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/**
 * Asks the browser where the person is. Only call this after they tap a
 * button. Resolves with how it went.
 */
export function requestCurrentLocation(): Promise<LocationStatus> {
  if (!("geolocation" in navigator)) {
    update({ ...LOCATION_OFF, status: "unavailable" })
    return Promise.resolve("unavailable")
  }

  update({ ...current, status: "asking" })
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        update({
          status: "on",
          position: { lat: coords.latitude, lng: coords.longitude },
          accuracyMetres: coords.accuracy,
        })
        resolve("on")
      },
      (error) => {
        const status =
          error.code === error.PERMISSION_DENIED
            ? "refused"
            : error.code === error.TIMEOUT
              ? "timed-out"
              : "unavailable"
        update({ ...LOCATION_OFF, status })
        resolve(status)
      },
      // A position from the last minute is close enough, and saves battery
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 }
    )
  })
}

export function turnOffCurrentLocation() {
  update(LOCATION_OFF)
}
