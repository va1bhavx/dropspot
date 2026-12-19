"use client"

import HomePin from "@/components/map/home-pin"
import MapMarker from "@/components/map/map-marker"
import PlaceMapCard from "@/components/map/place-map-card"
import PlacePin from "@/components/map/place-pin"
import YouDot from "@/components/map/you-dot"
import { useCurrentLocation } from "@/hooks/use-current-location"
import { useHomeLocation } from "@/hooks/use-home-location"
import { MAP_STYLES } from "@/lib/map-styles"
import { HYDERABAD_CENTER, type Place } from "@/lib/places"
import * as maplibregl from "maplibre-gl"
import { useEffect, useEffectEvent, useRef, useState } from "react"
import { Button } from "../ui/button"
import MapBrand from "./map-brand"
import MapCredits from "./map-credits"
import MapProfileLink from "./map-profile-link"
import MapSkeleton from "./map-skeleton"

interface CityMapProps {
  places: Place[]
  selectedPlace: Place | null
  onSelectPlace: (id: string) => void
  onClosePlace: () => void
  isDark: boolean
  /** On phones the page panel covers the lower part of the map. */
  isPanelOpen: boolean
  detailsHref?: string
  openedListId?: string
  initialCenter?: [number, number] // [lng, lat]
  initialZoom?: number
}

// The phone panel in route-panel.tsx is 72dvh tall
const PHONE_VISIBLE_AREA = 0.28

const CITY_CENTER: [number, number] = [
  HYDERABAD_CENTER.lng,
  HYDERABAD_CENTER.lat,
]

export function CityMap({
  places,
  selectedPlace,
  onSelectPlace,
  onClosePlace,
  isDark,
  isPanelOpen,
  detailsHref,
  openedListId,
  initialCenter = CITY_CENTER,
  initialZoom = 12.2,
}: CityMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const appliedStyleRef = useRef<string | null>(null)
  const [readyMap, setReadyMap] = useState<maplibregl.Map | null>(null)
  const home = useHomeLocation()
  const { position: here } = useCurrentLocation()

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
      // MapCredits shows the credits, where page panels can't cover them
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

  // 4. Show every pin when a list is opened
  const fitPlaces = useEffectEvent((map: maplibregl.Map) => {
    if (places.length === 0 || selectedPlace) return

    const bounds = new maplibregl.LngLatBounds()
    places.forEach((place) => bounds.extend([place.lng, place.lat]))

    const height = map.getContainer().clientHeight
    const isPhone = window.matchMedia("(width < 48rem)").matches
    const isCovered = isPhone && isPanelOpen
    map.fitBounds(bounds, {
      padding: {
        top: isCovered ? 60 : 80,
        bottom: isCovered ? height * (1 - PHONE_VISIBLE_AREA) + 12 : 120,
        left: 80,
        right: 80,
      },
      maxZoom: 15,
      duration: 900,
    })
  })

  useEffect(() => {
    if (readyMap && openedListId) fitPlaces(readyMap)
  }, [readyMap, openedListId, isPanelOpen])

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
      {!readyMap && (
        <div className="absolute inset-0">
          <MapSkeleton />
        </div>
      )}
      {readyMap && home && (
        <MapMarker map={readyMap} lat={home.lat} lng={home.lng} anchor="center">
          <HomePin />
        </MapMarker>
      )}
      {readyMap && here && (
        <MapMarker map={readyMap} lat={here.lat} lng={here.lng} anchor="center">
          <YouDot />
        </MapMarker>
      )}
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
            detailsHref={detailsHref}
            onClose={onClosePlace}
          />
        </MapMarker>
      )}
      <MapBrand />
      <MapProfileLink />
      <MapCredits />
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
