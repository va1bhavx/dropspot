import { SPOT_STATUSES, type SpotStatus } from "@/data/spot-statuses"
import { createBrowserStore } from "./browser-store"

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

// TODO: save to the user's account once login and the database exist
export const savedSpotsStore = createBrowserStore<SavedSpots>(
  "dropspot-saved-spots",
  { statuses: {}, lists: [] },
  isSavedSpots
)

export function saveSpot(placeId: string, status: SpotStatus) {
  const { statuses, lists } = savedSpotsStore.get()
  savedSpotsStore.set({ statuses: { ...statuses, [placeId]: status }, lists })
}

/** Removes a spot everywhere, and returns a function that puts it back. */
export function removeSpot(placeId: string) {
  const { statuses, lists } = savedSpotsStore.get()
  const { [placeId]: oldStatus, ...otherStatuses } = statuses
  const oldListIds = lists
    .filter((list) => list.placeIds.includes(placeId))
    .map((list) => list.id)

  savedSpotsStore.set({
    statuses: otherStatuses,
    lists: lists.map((list) => ({
      ...list,
      placeIds: list.placeIds.filter((id) => id !== placeId),
    })),
  })

  return () => {
    saveSpot(placeId, oldStatus)
    oldListIds.forEach((listId) => setSpotInList(listId, placeId, true))
  }
}

/** Adding a spot that isn't saved yet also saves it as "Want to go". */
export function setSpotInList(
  listId: string,
  placeId: string,
  isInList: boolean
) {
  const { statuses, lists } = savedSpotsStore.get()
  savedSpotsStore.set({
    statuses: isInList ? { [placeId]: "want-to-go", ...statuses } : statuses,
    lists: lists.map((list) => {
      if (list.id !== listId) return list
      const otherIds = list.placeIds.filter((id) => id !== placeId)
      return { ...list, placeIds: isInList ? [...otherIds, placeId] : otherIds }
    }),
  })
}

/** Returns the new list's id. */
export function createList(name: string) {
  const { statuses, lists } = savedSpotsStore.get()
  // Not crypto.randomUUID, which fails when testing on a phone over http
  const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
  savedSpotsStore.set({
    statuses,
    lists: [...lists, { id, name, placeIds: [] }],
  })
  return id
}

export function renameList(listId: string, name: string) {
  const { statuses, lists } = savedSpotsStore.get()
  savedSpotsStore.set({
    statuses,
    lists: lists.map((list) => (list.id === listId ? { ...list, name } : list)),
  })
}

/** Deletes only the list. Its spots stay saved. */
export function deleteList(listId: string) {
  const { statuses, lists } = savedSpotsStore.get()
  savedSpotsStore.set({
    statuses,
    lists: lists.filter((list) => list.id !== listId),
  })
}

export function clearSavedSpots() {
  savedSpotsStore.set(savedSpotsStore.emptyValue)
}

export function formatSpotCount(count: number) {
  return count === 1 ? "1 spot" : `${count} spots`
}
