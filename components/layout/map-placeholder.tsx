"use client"

import React, { useEffect, useRef, useState } from "react"
import * as maplibregl from "maplibre-gl"
import { Button } from "../ui/button"
import MapBrand from "./map-brand"

export interface DropSpotPin {
  id: string
  name: string
  neighborhood: string
  city: string
  emoji: string
  lat: number
  lng: number
  visited: boolean
}

interface CityMapProps {
  spots: DropSpotPin[]
  selectedSpotId: string | null
  onSelectSpot: (spotId: string) => void
  isDark: boolean
  initialCenter?: [number, number] // [lng, lat]
  initialZoom?: number
}

const MAP_STYLES = {
  light: "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json",
  dark: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",
} as const

const HYDERABAD_CENTER: [number, number] = [78.4483, 17.4156]

export function CityMap({
  spots,
  selectedSpotId,
  onSelectSpot,
  isDark,
  initialCenter = HYDERABAD_CENTER,
  initialZoom = 12.2,
}: CityMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const markersRef = useRef<Map<string, maplibregl.Marker>>(new Map())
  const appliedStyleRef = useRef<string | null>(null)
  const [mapLoaded, setMapLoaded] = useState(false)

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

    map.on("load", () => setMapLoaded(true))
    mapRef.current = map

    return () => {
      markersRef.current.forEach((m) => m.remove())
      markersRef.current.clear()
      map.remove()
      mapRef.current = null
      setMapLoaded(false)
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

  // 3. Render custom DropSpot markers
  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    markersRef.current.forEach((marker) => marker.remove())
    markersRef.current.clear()

    spots.forEach((spot) => {
      const isSelected = spot.id === selectedSpotId

      const el = document.createElement("button")
      el.type = "button"
      el.ariaLabel = `${spot.name} in ${spot.neighborhood}`
      el.style.zIndex = isSelected ? "30" : "10"
      el.className = `flex flex-col items-center transition-transform duration-150 focus:outline-none cursor-pointer ${
        isSelected ? "scale-105" : "hover:scale-[1.03]"
      }`

      const pillClasses = isSelected
        ? isDark
          ? "bg-zinc-100 text-zinc-900 border-transparent ring-2 ring-zinc-950"
          : "bg-zinc-900 text-zinc-50 border-transparent ring-2 ring-white"
        : isDark
          ? "bg-zinc-900/95 text-zinc-100 border-white/10 hover:border-white/25"
          : "bg-white/95 text-zinc-900 border-zinc-200 hover:border-zinc-400"

      const tipColor = isSelected
        ? isDark
          ? "#f4f4f5"
          : "#18181b"
        : isDark
          ? "#18181b"
          : "#ffffff"

      const visitedDot = spot.visited
        ? `<span class="w-1.5 h-1.5 rounded-full shrink-0 ${
            isSelected
              ? isDark
                ? "bg-emerald-600"
                : "bg-emerald-400"
              : "bg-emerald-500"
          }"></span>`
        : ""

      el.innerHTML = `
        <div class="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-xs font-semibold shadow-md ${pillClasses}">
          <span class="text-xs leading-none">${spot.emoji}</span>
          <span class="max-w-[130px] truncate whitespace-nowrap text-[11px]">${spot.name}</span>
          ${visitedDot}
        </div>
        <div class="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[6px] -mt-[1px]" style="border-top-color: ${tipColor}"></div>
      `

      el.addEventListener("click", (e) => {
        e.stopPropagation()
        onSelectSpot(spot.id)
      })

      const marker = new maplibregl.Marker({ element: el, anchor: "bottom" })
        .setLngLat([spot.lng, spot.lat])
        .addTo(map)

      markersRef.current.set(spot.id, marker)
    })
  }, [spots, selectedSpotId, isDark, onSelectSpot])

  // 4. Smooth camera glide on spot selection
  useEffect(() => {
    if (!mapLoaded || !selectedSpotId || !mapRef.current) return
    const target = spots.find((s) => s.id === selectedSpotId)
    if (!target) return

    mapRef.current.flyTo({
      center: [target.lng, target.lat],
      zoom: 15,
      duration: 900,
      essential: true,
    })
  }, [selectedSpotId, spots, mapLoaded])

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
