import { usePathname, useSearchParams } from "next/navigation"
import { useCollections } from "./use-collections"
import { useExplore } from "./use-explore"

/**
 * Which pins the map shows: the user's own on Collections, and ours elsewhere.
 * Render the caller inside `<Suspense>`.
 */
export function useMapPlaces() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const explore = useExplore()
  const collections = useCollections()

  // On phones, closing a panel leads to /map, which remembers where it came from
  const isCollections =
    pathname === "/collections" ||
    (pathname === "/map" && searchParams.get("from") === "collections")
  const detailsPage = isCollections ? "/collections" : "/explore"
  // Someone with nothing saved sees our picks instead of an empty map
  const showsSavedSpots = isCollections && collections.savedCount > 0

  return {
    places: showsSavedSpots ? collections.places : explore.places,
    openedListId: isCollections ? collections.openedList?.id : undefined,
    /** Where a pin's details can be read, if not on this page. */
    detailsHref: pathname === detailsPage ? undefined : detailsPage,
  }
}
