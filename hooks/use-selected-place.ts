import { findPlace } from "@/lib/places"
import { getPlacePath } from "@/lib/seo"
import { closeUrl, pushUrl, replaceUrl } from "@/lib/url-state"
import { useAllPlaces } from "./use-all-places"
import { useParams, useRouter, useSearchParams } from "next/navigation"

const PLACE_PARAM = "place"

export function openPlace(id: string) {
  const isAnotherPlaceOpen = new URLSearchParams(window.location.search).has(
    PLACE_PARAM
  )
  // Moving between places shouldn't fill up the Back button's history
  const updateUrl = isAnotherPlaceOpen ? replaceUrl : pushUrl
  updateUrl((params) => params.set(PLACE_PARAM, id))
}

export function closePlace() {
  closeUrl((params) => params.delete(PLACE_PARAM))
}

/** The id in `/place/[id]`, or undefined on every other page. */
export function usePlacePageId() {
  return useParams<{ id?: string }>().id
}

/** The open place, read from the URL. Render the caller inside `<Suspense>`. */
export function useSelectedPlace() {
  const placePageId = usePlacePageId()
  return findPlace(
    useAllPlaces(),
    useSearchParams().get(PLACE_PARAM) ?? placePageId ?? null
  )
}

/** What the map's pins do. A place's own page has to move to another page. */
export function useMapPlaceActions() {
  const router = useRouter()
  const isPlacePage = usePlacePageId() !== undefined

  if (!isPlacePage)
    return { onSelectPlace: openPlace, onClosePlace: closePlace }
  return {
    onSelectPlace: (id: string) => router.replace(getPlacePath(id)),
    onClosePlace: () => router.push("/explore"),
  }
}
