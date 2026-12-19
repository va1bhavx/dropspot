import { findPlaces } from "@/lib/places"
import { usePathname, useSearchParams } from "next/navigation"
import { useCollections } from "./use-collections"
import { useExplore } from "./use-explore"
import { useAllPlaces } from "./use-all-places"
import { useSavedSpots } from "./use-saved-spots"
import { usePlacePageId } from "./use-selected-place"

/**
 * Which pins the map shows: the user's own on Collections and Profile, and
 * ours elsewhere. Render the caller inside `<Suspense>`.
 */
export function useMapPlaces() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const isPlacePage = usePlacePageId() !== undefined
  const explore = useExplore()
  const allPlaces = useAllPlaces()
  const collections = useCollections()
  const savedIds = Object.keys(useSavedSpots().statuses)

  // On phones, closing a panel leads to /map, which remembers where it came from
  const page = pathname === "/map" ? `/${searchParams.get("from")}` : pathname
  const isCollections = page === "/collections"
  const isProfile = page === "/profile"
  const detailsPage = isCollections || isProfile ? "/collections" : "/explore"

  let places = explore.places
  // Someone with nothing saved sees our picks instead of an empty map
  if (savedIds.length > 0) {
    if (isCollections) places = collections.places
    if (isProfile) places = findPlaces(allPlaces, savedIds)
  }

  return {
    places,
    openedListId: isCollections ? collections.openedList?.id : undefined,
    /** Where a pin's details can be read, if not on this page. */
    detailsHref:
      isPlacePage || pathname === detailsPage ? undefined : detailsPage,
  }
}
