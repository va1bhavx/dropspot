import { VIBES } from "@/data/place-filters"
import { SPOT_STATUSES, type SpotStatus } from "@/data/spot-statuses"
import { createBrowserStore } from "./browser-store"
import type { Coordinates } from "./distance"

// What this browser keeps: a guest's only copy, or a copy of the account's data
// so pages show it at once. To change it, use `saved-spots.ts` and
// `favourite-vibes.ts` and `home-location.ts`, which also save to the account.

export interface SpotList {
  id: string
  name: string
  placeIds: string[]
}

export interface SavedSpots {
  /** Every saved place and its status. A place without one isn't saved. */
  statuses: Record<string, SpotStatus>
  lists: SpotList[]
}

/** A place someone added themselves. Its id starts with "mine-". */
export interface MyPlace {
  id: string
  name: string
  lat: number
  lng: number
  area: string | null
  /** The Reel or post it came from */
  link: string | null
  note: string | null
  /** Whether they suggested it to DropSpot, and the team's answer so far */
  suggestion?: "waiting" | "declined" | null
}

export interface AccountData extends SavedSpots {
  favouriteVibes: string[]
  /** Already rounded to about 100 m. Null until they set one. */
  home: Coordinates | null
  myPlaces: MyPlace[]
}

function isSavedSpots(data: unknown): data is SavedSpots {
  if (typeof data !== "object" || data === null) return false
  const { statuses, lists } = data as Partial<SavedSpots>
  return (
    typeof statuses === "object" &&
    statuses !== null &&
    Object.values(statuses).every((status) =>
      SPOT_STATUSES.some((item) => item.value === status)
    ) &&
    Array.isArray(lists) &&
    lists.every(
      (list) =>
        typeof list?.id === "string" &&
        typeof list.name === "string" &&
        Array.isArray(list.placeIds)
    )
  )
}

function isHome(data: unknown): data is Coordinates | null {
  if (data === null) return true
  if (typeof data !== "object") return false
  const { lat, lng } = data as Partial<Coordinates>
  return Number.isFinite(lat) && Number.isFinite(lng)
}

function isMyPlaceList(data: unknown): data is MyPlace[] {
  return (
    Array.isArray(data) &&
    data.every(
      (place) =>
        typeof place?.id === "string" &&
        typeof place.name === "string" &&
        Number.isFinite(place.lat) &&
        Number.isFinite(place.lng)
    )
  )
}

function isVibeList(data: unknown): data is string[] {
  return (
    Array.isArray(data) &&
    data.every((vibe) => VIBES.some((item) => item.value === vibe))
  )
}

export const savedSpotsStore = createBrowserStore<SavedSpots>(
  "dropspot-saved-spots",
  { statuses: {}, lists: [] },
  isSavedSpots
)

export const favouriteVibesStore = createBrowserStore<string[]>(
  "dropspot-favourite-vibes",
  [],
  isVibeList
)

export const homeStore = createBrowserStore<Coordinates | null>(
  "dropspot-home",
  null,
  isHome
)

export const myPlacesStore = createBrowserStore<MyPlace[]>(
  "dropspot-my-places",
  [],
  isMyPlaceList
)

export function getLocalData(): AccountData {
  return {
    ...savedSpotsStore.get(),
    favouriteVibes: favouriteVibesStore.get(),
    home: homeStore.get(),
    myPlaces: myPlacesStore.get(),
  }
}

export function setLocalData({
  statuses,
  lists,
  favouriteVibes,
  home,
  myPlaces,
}: AccountData) {
  savedSpotsStore.set({ statuses, lists })
  favouriteVibesStore.set(favouriteVibes)
  homeStore.set(home)
  myPlacesStore.set(myPlaces)
}

export function clearLocalData() {
  savedSpotsStore.set(savedSpotsStore.emptyValue)
  favouriteVibesStore.set(favouriteVibesStore.emptyValue)
  homeStore.set(homeStore.emptyValue)
  myPlacesStore.set(myPlacesStore.emptyValue)
}
