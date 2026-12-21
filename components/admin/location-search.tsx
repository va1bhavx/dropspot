"use client"

import { searchLocationsAction } from "@/app/admin/places/actions"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Coordinates } from "@/lib/distance"
import type { LocationResult } from "@/lib/server/location-search"
import { Search01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useState, useTransition } from "react"

interface LocationSearchProps {
  /** Searches look near here */
  city: { name: string } & Coordinates
  /** Says what the search is for, for screen readers */
  label: string
  onPick: (position: Coordinates) => void
}

/** Searches OpenStreetMap for a position, when someone presses Search. */
export default function LocationSearch({
  city,
  label,
  onPick,
}: LocationSearchProps) {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<LocationResult[] | null>(null)
  const [message, setMessage] = useState("")
  const [isSearching, startSearching] = useTransition()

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
              if (query.trim()) search()
            }
          }}
          placeholder={`Search a name or area in ${city.name}`}
          aria-label={label}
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
                "Nothing found. Try another name, or paste its position from Google Maps."}
            </p>
          )}
          {results.map((result) => (
            <button
              key={`${result.lat},${result.lng}`}
              type="button"
              onClick={() => {
                onPick({ lat: result.lat, lng: result.lng })
                setResults(null)
              }}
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
    </div>
  )
}
