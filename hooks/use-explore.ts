import { SOURCE_FILTERS, VIBE_FILTERS } from "@/data/place-filters"
import { filterPlaces, getPlace, type PlaceFilters } from "@/lib/places"
import { closeUrl, pushUrl, replaceUrl } from "@/lib/url-state"
import { useSearchParams } from "next/navigation"

const PLACE_PARAM = "place"
const FILTER_PARAMS = { search: "q", vibe: "vibe", source: "source" } as const
const EMPTY_FILTERS: PlaceFilters = { search: "", vibe: "all", source: "all" }

export function setExploreFilters(filters: Partial<PlaceFilters>) {
  replaceUrl((params) => {
    for (const [name, value] of Object.entries(filters)) {
      const param = FILTER_PARAMS[name as keyof PlaceFilters]
      if (value && value !== "all") params.set(param, value)
      else params.delete(param)
    }
  })
}

export function clearExploreFilters() {
  setExploreFilters(EMPTY_FILTERS)
}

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

/**
 * What the Explore panel and the map should both show, read from the URL.
 * Render the caller inside `<Suspense>`.
 */
export function useExplore() {
  const searchParams = useSearchParams()
  const vibe = searchParams.get(FILTER_PARAMS.vibe)
  const source = searchParams.get(FILTER_PARAMS.source)

  const filters: PlaceFilters = {
    search: searchParams.get(FILTER_PARAMS.search) ?? "",
    vibe: VIBE_FILTERS.find((item) => item.value === vibe)?.value ?? "all",
    source:
      SOURCE_FILTERS.find((item) => item.value === source)?.value ?? "all",
  }

  return {
    filters,
    places: filterPlaces(filters),
    selectedPlace: getPlace(searchParams.get(PLACE_PARAM)),
  }
}
