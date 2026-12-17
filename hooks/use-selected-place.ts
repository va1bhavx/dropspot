import { getPlace } from "@/lib/places"
import { closeUrl, pushUrl, replaceUrl } from "@/lib/url-state"
import { useSearchParams } from "next/navigation"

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

/** The open place, read from the URL. Render the caller inside `<Suspense>`. */
export function useSelectedPlace() {
  return getPlace(useSearchParams().get(PLACE_PARAM))
}
