"use client"

import type { Coordinates } from "@/lib/distance"
import { MAP_STYLES } from "@/lib/map-styles"
import { cn } from "@/lib/utils"
import * as maplibregl from "maplibre-gl"
import { useTheme } from "next-themes"
import { useEffect, useRef } from "react"
import ErrorFallback from "./error-fallback"

interface PinPickerMapProps {
  position: Coordinates
  onPositionChange: (position: Coordinates) => void
  zoom?: number
  /** Says what the pin is for, for screen readers */
  label: string
  className?: string
}

/**
 * A map with a pin that people drag, or move by tapping the map. Some devices
 * can't draw it, so always offer another way to set the position too.
 */
export default function PinPickerMap(props: PinPickerMapProps) {
  return (
    <ErrorFallback
      fallback={
        <p
          role="status"
          className={cn(
            "flex items-center justify-center rounded-lg border bg-muted px-6 text-center text-sm text-muted-foreground",
            props.className
          )}
        >
          The map didn&apos;t load. You can still set the position with the
          other options here.
        </p>
      }
    >
      <PinMap {...props} />
    </ErrorFallback>
  )
}

function PinMap({
  position,
  onPositionChange,
  zoom = 15,
  label,
  className,
}: PinPickerMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const markerRef = useRef<maplibregl.Marker | null>(null)
  const { resolvedTheme } = useTheme()
  // The map's own listeners are added once, so they read the latest callback here
  const onChangeRef = useRef(onPositionChange)
  useEffect(() => {
    onChangeRef.current = onPositionChange
  })

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return
    maplibregl.setWorkerUrl("/maplibre-worker.js")
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: resolvedTheme === "dark" ? MAP_STYLES.dark : MAP_STYLES.light,
      center: [position.lng, position.lat],
      zoom,
    })
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }))

    const marker = new maplibregl.Marker({ draggable: true })
      .setLngLat([position.lng, position.lat])
      .addTo(map)
    marker.on("dragend", () => {
      const { lat, lng } = marker.getLngLat()
      onChangeRef.current({ lat, lng })
    })
    map.on("click", ({ lngLat }) => {
      marker.setLngLat(lngLat)
      onChangeRef.current({ lat: lngLat.lat, lng: lngLat.lng })
    })

    mapRef.current = map
    markerRef.current = marker
    return () => {
      map.remove()
      mapRef.current = null
    }
    // The map is made once. Later changes move the pin instead.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // When the position comes from outside (a search, an area), fly the pin there
  useEffect(() => {
    const marker = markerRef.current
    const map = mapRef.current
    if (!marker || !map) return
    const current = marker.getLngLat()
    if (current.lat === position.lat && current.lng === position.lng) return
    marker.setLngLat([position.lng, position.lat])
    map.flyTo({
      center: [position.lng, position.lat],
      zoom: Math.max(map.getZoom(), 15),
    })
  }, [position])

  return (
    <div
      ref={containerRef}
      aria-label={label}
      // Dragging the map in a bottom sheet mustn't close the sheet
      data-base-ui-swipe-ignore
      className={cn(
        // globals.css lifts map controls by the phone dock's height. No dock here.
        "overflow-hidden rounded-lg border [--dock-offset:0px]",
        className
      )}
    />
  )
}
