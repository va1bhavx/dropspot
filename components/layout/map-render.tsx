"use client"

import { closePlace, openPlace, useExplore } from "@/hooks/use-explore"
import dynamic from "next/dynamic"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import { useSyncExternalStore } from "react"

const CityMap = dynamic(
  () => import("./map-placeholder").then((mod) => mod.CityMap),
  {
    ssr: false,
  }
)

const noopSubscribe = () => () => {}

export default function MapRender() {
  const pathname = usePathname()
  const { places, selectedPlace } = useExplore()
  const { resolvedTheme } = useTheme()
  // False on the server and during hydration, so both render the same HTML
  const isHydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  )

  return (
    <main aria-label="Map" className="min-w-0 flex-1 bg-muted">
      {isHydrated && resolvedTheme && (
        <CityMap
          places={places}
          selectedPlace={selectedPlace}
          onSelectPlace={openPlace}
          onClosePlace={closePlace}
          isDark={resolvedTheme === "dark"}
          isPanelOpen={pathname !== "/map"}
          showDetailsLink={pathname !== "/explore"}
        />
      )}
    </main>
  )
}
