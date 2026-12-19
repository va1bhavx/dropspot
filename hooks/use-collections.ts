import { SPOT_STATUSES, type SpotStatus } from "@/data/spot-statuses"
import { findPlaces } from "@/lib/places"
import { closeUrl, pushUrl, replaceUrl } from "@/lib/url-state"
import { useSearchParams } from "next/navigation"
import { useAllPlaces } from "./use-all-places"
import { useSavedSpots } from "./use-saved-spots"

export type CollectionsTab = "spots" | "lists"
export type StatusFilter = SpotStatus | "all"

// Not "tab", which modals already use
const TAB_PARAM = "view"
const STATUS_PARAM = "status"
const LIST_PARAM = "list"

export function setCollectionsTab(tab: CollectionsTab) {
  replaceUrl((params) => {
    params.delete(STATUS_PARAM)
    if (tab === "lists") params.set(TAB_PARAM, tab)
    else params.delete(TAB_PARAM)
  })
}

export function setStatusFilter(status: StatusFilter) {
  replaceUrl((params) => {
    if (status === "all") params.delete(STATUS_PARAM)
    else params.set(STATUS_PARAM, status)
  })
}

export function openList(id: string) {
  pushUrl((params) => params.set(LIST_PARAM, id))
}

export function closeList() {
  closeUrl((params) => params.delete(LIST_PARAM))
}

/**
 * The tab, filter, open list and places on Collections, read from the URL.
 * Render the caller inside `<Suspense>`.
 */
export function useCollections() {
  const searchParams = useSearchParams()
  const { statuses, lists } = useSavedSpots()
  const allPlaces = useAllPlaces()

  const status = searchParams.get(STATUS_PARAM)
  const statusFilter: StatusFilter =
    SPOT_STATUSES.find((item) => item.value === status)?.value ?? "all"
  const tab: CollectionsTab =
    searchParams.get(TAB_PARAM) === "lists" ? "lists" : "spots"
  const openedList =
    lists.find((list) => list.id === searchParams.get(LIST_PARAM)) ?? null

  const savedIds = Object.keys(statuses)
  const shownIds =
    openedList?.placeIds ??
    savedIds.filter(
      (id) => statusFilter === "all" || statuses[id] === statusFilter
    )

  return {
    tab,
    statusFilter,
    lists,
    openedList,
    savedCount: savedIds.length,
    places: findPlaces(allPlaces, shownIds),
  }
}
