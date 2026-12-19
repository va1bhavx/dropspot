"use client"

import { searchLocationsAction } from "@/app/admin/places/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { MAP_STYLES } from "@/lib/map-styles"
import type { LocationResult } from "@/lib/server/location-search"
import { Search01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import * as maplibregl from "maplibre-gl"
import { useTheme } from "next-themes"
import { useEffect, useRef, useState, useTransition } from "react"

interface LocationPickerProps {
  /** Where the pin starts */
  initialPosition: { lat: number; lng: number }
  /** Searches look near here */
  city: { name: string; lat: number; lng: number }
}

/**
 * Search OpenStreetMap to get close, then drag the pin onto the exact spot.
 * Sends `lat` and `lng` with the form.
 */
export default function LocationPicker({
  initialPosition,
  city,
}: LocationPickerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const markerRef = useRef<maplibregl.Marker | null>(null)
  const [position, setPosition] = useState(initialPosition)
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<LocationResult[] | null>(null)
  const [message, setMessage] = useState("")
  const [isSearching, startSearching] = useTransition()
  const { resolvedTheme } = useTheme()

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return
    maplibregl.setWorkerUrl("/maplibre-worker.js")
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: resolvedTheme === "dark" ? MAP_STYLES.dark : MAP_STYLES.light,
      center: [initialPosition.lng, initialPosition.lat],
      zoom: 15,
    })
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }))

    const marker = new maplibregl.Marker({ draggable: true })
      .setLngLat([initialPosition.lng, initialPosition.lat])
      .addTo(map)
    marker.on("dragend", () => {
      const { lat, lng } = marker.getLngLat()
      setPosition({ lat, lng })
    })
    // Clicking the map moves the pin there too
    map.on("click", (event) => {
      marker.setLngLat(event.lngLat)
      setPosition({ lat: event.lngLat.lat, lng: event.lngLat.lng })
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

  const moveTo = (result: LocationResult) => {
    markerRef.current?.setLngLat([result.lng, result.lat])
    mapRef.current?.flyTo({ center: [result.lng, result.lat], zoom: 17 })
    setPosition({ lat: result.lat, lng: result.lng })
    setResults(null)
  }

  // Only when someone presses Search: OpenStreetMap doesn't allow search-as-you-type
  const search = () =>
    startSearching(async () => {
      const response = await searchLocationsAction(query, city)
      setResults(response.results)
      setMessage(response.message ?? "")
    })

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          // Enter would send the whole place form
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault()
              search()
            }
          }}
          placeholder={`Search a name or area in ${city.name}`}
          aria-label="Search for the place on the map"
          className="h-9 text-sm"
        />
        <Button
          type="button"
          variant="secondary"
          className="h-9"
          onClick={search}
          disabled={isSearching || !query.trim()}
        >
          <HugeiconsIcon icon={Search01Icon} aria-hidden="true" />
          {isSearching ? "Searching…" : "Search"}
        </Button>
      </div>

      {results && (
        <div role="status" className="flex flex-col rounded-md border text-sm">
          {results.length === 0 && (
            <p className="p-2 text-muted-foreground">
              {message ||
                "Nothing found. Try the area's name, then drag the pin."}
            </p>
          )}
          {results.map((result) => (
            <button
              key={`${result.lat},${result.lng}`}
              type="button"
              onClick={() => moveTo(result)}
              className="truncate p-2 text-left hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
            >
              {result.name}
            </button>
          ))}
          <p className="border-t p-2 text-xs text-muted-foreground">
            Search by OpenStreetMap Nominatim. © OpenStreetMap contributors
          </p>
        </div>
      )}

      <div
        ref={containerRef}
        aria-label="Map. Drag the pin, or click, to set the place's position."
        className="h-80 overflow-hidden rounded-lg border md:h-96"
      />
      <p className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
        <span>
          Pin at {position.lat.toFixed(5)}, {position.lng.toFixed(5)}
        </span>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${position.lat},${position.lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2"
        >
          Compare in Google Maps
        </a>
      </p>
      <input type="hidden" name="lat" value={position.lat} />
      <input type="hidden" name="lng" value={position.lng} />
    </div>
  )
}
