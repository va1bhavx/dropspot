"use client"

import PinPickerMap from "@/components/shared/pin-picker-map"
import { buttonVariants } from "@/components/ui/button"
import { isFarFromCity } from "@/lib/coordinates"
import type { Coordinates } from "@/lib/distance"
import { getPinMapsUrl } from "@/lib/places"
import { useState } from "react"
import CoordinateFields from "./coordinate-fields"
import HereNowButton from "./here-now-button"
import LocationSearch from "./location-search"

interface LocationPickerProps {
  /** Null for a new place, so it's never saved at the city centre */
  initialPosition: Coordinates | null
  city: { name: string } & Coordinates
  error?: string
}

/**
 * Search to get close, then drag the pin, type the exact position, or use
 * where you're standing. Sends `lat` and `lng` with the form.
 */
export default function LocationPicker({
  initialPosition,
  city,
  error,
}: LocationPickerProps) {
  const [position, setPosition] = useState(initialPosition)

  return (
    <div className="flex flex-col gap-3">
      <LocationSearch
        city={city}
        label="Search for the place on the map"
        onPick={setPosition}
      />
      <PinPickerMap
        position={position ?? city}
        onPositionChange={setPosition}
        label="Map. Drag the pin, or click, to set the place's position."
        className="h-80 md:h-96"
      />
      {!position && (
        <p className="text-sm text-muted-foreground">
          The position isn&apos;t set yet. The pin is only at the centre of{" "}
          {city.name}.
        </p>
      )}
      {position && isFarFromCity(position, city) && (
        <p role="alert" className="text-sm text-destructive">
          This is far outside {city.name}. Check that latitude and longitude
          aren&apos;t swapped.
        </p>
      )}
      <CoordinateFields
        position={position}
        onPositionChange={setPosition}
        error={error}
      />
      <div className="flex flex-wrap gap-2">
        <HereNowButton onPositionChange={setPosition} />
        {position && (
          <a
            href={getPinMapsUrl(position)}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ variant: "ghost", className: "h-9" })}
          >
            Compare in Google Maps
          </a>
        )}
      </div>
    </div>
  )
}
