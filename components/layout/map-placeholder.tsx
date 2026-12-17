"use client"

import MapMarker from "@/components/map/map-marker"
import PlaceMapCard from "@/components/map/place-map-card"
import PlacePin from "@/components/map/place-pin"
import type { Place } from "@/lib/places"
import * as maplibregl from "maplibre-gl"
import { useEffect, useRef, useState } from "react"
import { Button } from "../ui/button"
import MapBrand from "./map-brand"

interface CityMapProps {
  places: Place[]
  selectedPlace: Place | null
  onSelectPlace: (id: string) => void
  onClosePlace: () => void
  isDark: boolean
  /** On phones the page panel covers the lower part of the map. */
  isPanelOpen: boolean
  showDetailsLink: boolean
  initialCenter?: [number, number] // [lng, lat]
  initialZoom?: number
}

const MAP_STYLES = {
  light: "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json",
  dark: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",
} as const

// The phone panel in route-panel.tsx is 72dvh tall
const PHONE_VISIBLE_AREA = 0.28

const HYDERABAD_CENTER: [number, number] = [78.4483, 17.4156]

export function CityMap({
  places,
  selectedPlace,
  onSelectPlace,
  onClosePlace,
  isDark,
  isPanelOpen,
  showDetailsLink,
  initialCenter = HYDERABAD_CENTER,
  initialZoom = 12.2,
}: CityMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const appliedStyleRef = useRef<string | null>(null)
  const [readyMap, setReadyMap] = useState<maplibregl.Map | null>(null)

  // 1. Initialize MapLibre once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    const style = isDark ? MAP_STYLES.dark : MAP_STYLES.light
    appliedStyleRef.current = style

    maplibregl.setWorkerUrl("/maplibre-worker.js")
    const map = new maplibregl.Map({
      container: containerRef.current,
      style,
      center: initialCenter,
      zoom: initialZoom,
      attributionControl: false,
    })

    map.addControl(
      new maplibregl.NavigationControl({ showCompass: false }),
      "bottom-right"
    )

    map.once("style.load", () => setReadyMap(map))
    mapRef.current = map

    return () => {
      setReadyMap(null)
      map.remove()
      mapRef.current = null
    }
  }, [])

  // 2. Sync Light / Dark theme
  useEffect(() => {
    const style = isDark ? MAP_STYLES.dark : MAP_STYLES.light
    // The map is created with the current style, so only act on real changes
    if (!mapRef.current || appliedStyleRef.current === style) return
    appliedStyleRef.current = style
    mapRef.current.setStyle(style)
  }, [isDark])

  // 3. Move to the selected place, leaving room above it for its card
  useEffect(() => {
    if (!readyMap || !selectedPlace) return

    const height = readyMap.getContainer().clientHeight
    const isPhone = window.matchMedia("(width < 48rem)").matches
    const offsetY =
      isPhone && isPanelOpen
        ? height * PHONE_VISIBLE_AREA - height / 2 - 16
        : 60

    readyMap.flyTo({
      center: [selectedPlace.lng, selectedPlace.lat],
      zoom: 15,
      offset: [0, offsetY],
      duration: 900,
    })
  }, [readyMap, selectedPlace, isPanelOpen])

  const handleRecenter = () => {
    mapRef.current?.flyTo({
      center: initialCenter,
      zoom: initialZoom,
      pitch: 0,
      bearing: 0,
      duration: 800,
    })
  }

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div ref={containerRef} className="h-full w-full" />
      {readyMap &&
        places
          .filter((place) => place.id !== selectedPlace?.id)
          .map((place) => (
            <MapMarker
              key={place.id}
              map={readyMap}
              lat={place.lat}
              lng={place.lng}
            >
              <PlacePin place={place} onSelect={onSelectPlace} />
            </MapMarker>
          ))}
      {readyMap && selectedPlace && (
        <MapMarker
          map={readyMap}
          lat={selectedPlace.lat}
          lng={selectedPlace.lng}
          isOnTop
        >
          <PlaceMapCard
            place={selectedPlace}
            showDetailsLink={showDetailsLink}
            onClose={onClosePlace}
          />
        </MapMarker>
      )}
      <MapBrand />
      <Button
        type="button"
        onClick={handleRecenter}
        title="Recenter City View"
        className="absolute right-[10px] bottom-[calc(82px+var(--dock-offset))] z-20 flex h-[29px] w-[29px] items-center justify-center rounded-[4px] border bg-popover text-popover-foreground shadow-sm transition-colors hover:bg-accent"
      >
        <svg
          className="h-3.5 w-3.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
        </svg>
      </Button>
    </div>
  )
}
