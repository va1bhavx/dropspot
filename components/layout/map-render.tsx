"use client"

import { useMapPlaces } from "@/hooks/use-map-places"
import {
  closePlace,
  openPlace,
  useSelectedPlace,
} from "@/hooks/use-selected-place"
import dynamic from "next/dynamic"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import { useSyncExternalStore } from "react"
import MapSkeleton from "./map-skeleton"

const CityMap = dynamic(
  () => import("./map-placeholder").then((mod) => mod.CityMap),
  {
    ssr: false,
    loading: () => <MapSkeleton />,
  }
)

const noopSubscribe = () => () => {}

export default function MapRender() {
  const pathname = usePathname()
  const { places, openedListId, detailsHref } = useMapPlaces()
  const selectedPlace = useSelectedPlace()
  const { resolvedTheme } = useTheme()
  // False on the server and during hydration, so both render the same HTML
  const isHydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  )

  return (
    <main aria-label="Map" className="min-w-0 flex-1 bg-muted">
      {isHydrated && resolvedTheme ? (
        <CityMap
          places={places}
          selectedPlace={selectedPlace}
          onSelectPlace={openPlace}
          onClosePlace={closePlace}
          isDark={resolvedTheme === "dark"}
          isPanelOpen={pathname !== "/map"}
          detailsHref={detailsHref}
          openedListId={openedListId}
        />
      ) : (
        <MapSkeleton />
      )}
    </main>
  )
}
