"use client"

import ErrorFallback from "@/components/shared/error-fallback"
import { useIsHydrated } from "@/hooks/use-is-hydrated"
import { useMapPlaces } from "@/hooks/use-map-places"
import {
  useMapPlaceActions,
  useSelectedPlace,
} from "@/hooks/use-selected-place"
import dynamic from "next/dynamic"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import MapSkeleton from "./map-skeleton"
import MapUnavailable from "./map-unavailable"

const CityMap = dynamic(
  () => import("./map-placeholder").then((mod) => mod.CityMap),
  {
    ssr: false,
    loading: () => <MapSkeleton />,
  }
)

export default function MapRender() {
  const pathname = usePathname()
  const { places, openedListId, detailsHref } = useMapPlaces()
  const selectedPlace = useSelectedPlace()
  const placeActions = useMapPlaceActions()
  const { resolvedTheme } = useTheme()
  const isHydrated = useIsHydrated()

  return (
    <main aria-label="Map" className="min-w-0 flex-1 bg-muted">
      {isHydrated && resolvedTheme ? (
        <ErrorFallback fallback={<MapUnavailable />}>
          <CityMap
            places={places}
            selectedPlace={selectedPlace}
            {...placeActions}
            isDark={resolvedTheme === "dark"}
            isPanelOpen={pathname !== "/map"}
            detailsHref={detailsHref}
            openedListId={openedListId}
          />
        </ErrorFallback>
      ) : (
        <MapSkeleton />
      )}
    </main>
  )
}
