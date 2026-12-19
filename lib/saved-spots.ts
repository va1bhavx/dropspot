import type { SpotStatus } from "@/data/spot-statuses"
import { saveToAccount } from "./account-sync"
import { createId } from "./create-id"
import { savedSpotsStore } from "./local-data"
import { addMyPlace, forgetMyPlace } from "./my-places"
import { isMyPlaceId } from "./my-place-rules"

export function saveSpot(placeId: string, status: SpotStatus) {
  const { statuses, lists } = savedSpotsStore.get()
  savedSpotsStore.set({ statuses: { ...statuses, [placeId]: status }, lists })
  saveToAccount({ type: "save-spot", placeId, status })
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
  saveToAccount({ type: "remove-spot", placeId })
  // Someone's own place exists only as their spot, so it goes too
  const myPlace = isMyPlaceId(placeId) ? forgetMyPlace(placeId) : null

  return () => {
    if (myPlace) addMyPlace(myPlace, oldStatus)
    else saveSpot(placeId, oldStatus)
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
    statuses: isInList
      ? { ...statuses, [placeId]: statuses[placeId] ?? "want-to-go" }
      : statuses,
    lists: lists.map((list) => {
      if (list.id !== listId) return list
      const otherIds = list.placeIds.filter((id) => id !== placeId)
      return { ...list, placeIds: isInList ? [...otherIds, placeId] : otherIds }
    }),
  })
  saveToAccount({ type: "set-spot-in-list", listId, placeId, isInList })
}

/** Returns the new list's id. */
export function createList(name: string) {
  const { statuses, lists } = savedSpotsStore.get()
  const id = createId()
  savedSpotsStore.set({
    statuses,
    lists: [...lists, { id, name, placeIds: [] }],
  })
  saveToAccount({ type: "create-list", listId: id, name })
  return id
}

export function renameList(listId: string, name: string) {
  const { statuses, lists } = savedSpotsStore.get()
  savedSpotsStore.set({
    statuses,
    lists: lists.map((list) => (list.id === listId ? { ...list, name } : list)),
  })
  saveToAccount({ type: "rename-list", listId, name })
}

/** Deletes only the list. Its spots stay saved. */
export function deleteList(listId: string) {
  const { statuses, lists } = savedSpotsStore.get()
  savedSpotsStore.set({
    statuses,
    lists: lists.filter((list) => list.id !== listId),
  })
  saveToAccount({ type: "delete-list", listId })
}

export function formatSpotCount(count: number) {
  return count === 1 ? "1 spot" : `${count} spots`
}
