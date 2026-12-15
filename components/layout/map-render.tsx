"use client"

import dynamic from "next/dynamic"
import { useTheme } from "next-themes"
import { useState, useSyncExternalStore } from "react"
import type { DropSpotPin } from "./map-placeholder"

const CityMap = dynamic(
  () => import("./map-placeholder").then((mod) => mod.CityMap),
  {
    ssr: false,
  }
)

const noopSubscribe = () => () => {}

export default function MapRender({
  initialSpots,
}: {
  initialSpots: DropSpotPin[]
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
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
          spots={initialSpots}
          selectedSpotId={selectedId}
          onSelectSpot={setSelectedId}
          isDark={resolvedTheme === "dark"}
        />
      )}
    </main>
  )
}
