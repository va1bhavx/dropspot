import { VIBE_FILTERS } from "@/data/place-filters"
import { sortByFavouriteVibes } from "@/lib/favourite-vibes"
import { filterPlaces, type PlaceFilters } from "@/lib/places"
import { replaceUrl } from "@/lib/url-state"
import { useSearchParams } from "next/navigation"
import { useFavouriteVibes } from "./use-favourite-vibes"
import { usePlaces } from "./use-places"

const FILTER_PARAMS = { search: "q", vibe: "vibe" } as const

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
  setExploreFilters({ search: "", vibe: "all" })
}

/**
 * The filters and places on Explore, read from the URL.
 * Render the caller inside `<Suspense>`.
 */
export function useExplore() {
  const searchParams = useSearchParams()
  const favouriteVibes = useFavouriteVibes()
  const allPlaces = usePlaces()
  const vibe = searchParams.get(FILTER_PARAMS.vibe)

  const filters: PlaceFilters = {
    search: searchParams.get(FILTER_PARAMS.search) ?? "",
    vibe: VIBE_FILTERS.find((item) => item.value === vibe)?.value ?? "all",
  }

  return {
    filters,
    /** Every vibe, with how many places match it and the current search. */
    vibeOptions: VIBE_FILTERS.map((option) => ({
      ...option,
      count: filterPlaces(allPlaces, { ...filters, vibe: option.value }).length,
    })),
    places: sortByFavouriteVibes(
      filterPlaces(allPlaces, filters),
      favouriteVibes
    ),
  }
}
