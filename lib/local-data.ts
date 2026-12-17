import { VIBES } from "@/data/place-filters"
import { SPOT_STATUSES, type SpotStatus } from "@/data/spot-statuses"
import { createBrowserStore } from "./browser-store"

// What this browser keeps: a guest's only copy, or a copy of the account's data
// so pages show it at once. To change it, use `saved-spots.ts` and
// `favourite-vibes.ts`, which also save to the account.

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

export interface AccountData extends SavedSpots {
  favouriteVibes: string[]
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

export function getLocalData(): AccountData {
  return { ...savedSpotsStore.get(), favouriteVibes: favouriteVibesStore.get() }
}

export function setLocalData({ statuses, lists, favouriteVibes }: AccountData) {
  savedSpotsStore.set({ statuses, lists })
  favouriteVibesStore.set(favouriteVibes)
}

export function clearLocalData() {
  savedSpotsStore.set(savedSpotsStore.emptyValue)
  favouriteVibesStore.set(favouriteVibesStore.emptyValue)
}
