"use client"

import dynamic from "next/dynamic"
import { useTheme } from "next-themes"
import { useState } from "react"
import type { DropSpotPin } from "./map-placeholder"

const CityMap = dynamic(
  () => import("./map-placeholder").then((mod) => mod.CityMap),
  {
    ssr: false,
  }
)

export default function MapRender({
  initialSpots,
}: {
  initialSpots: DropSpotPin[]
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const { resolvedTheme } = useTheme()

  return (
    <main aria-label="Map" className="min-w-0 flex-1 bg-muted">
      {resolvedTheme && (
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
