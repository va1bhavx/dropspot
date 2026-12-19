"use client"

import { searchLocationsAction } from "@/app/admin/places/actions"
import PinPickerMap from "@/components/shared/pin-picker-map"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { LocationResult } from "@/lib/server/location-search"
import { Search01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useState, useTransition } from "react"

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
  const [position, setPosition] = useState(initialPosition)
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<LocationResult[] | null>(null)
  const [message, setMessage] = useState("")
  const [isSearching, startSearching] = useTransition()

  const moveTo = (result: LocationResult) => {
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

      <PinPickerMap
        position={position}
        onPositionChange={setPosition}
        label="Map. Drag the pin, or click, to set the place's position."
        className="h-80 md:h-96"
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
