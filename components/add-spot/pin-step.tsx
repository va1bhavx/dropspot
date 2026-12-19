"use client"

import LocationProblem from "@/components/distance/location-problem"
import PinPickerMap from "@/components/shared/pin-picker-map"
import { Button } from "@/components/ui/button"
import {
  getCurrentLocation,
  requestCurrentLocation,
  type LocationStatus,
} from "@/lib/current-location"
import type { Coordinates } from "@/lib/distance"
import { Location01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useState } from "react"

interface PinStepProps {
  position: Coordinates
  onPositionChange: (position: Coordinates) => void
  zoom: number
  /** Shown over the map, such as search results */
  overlay?: React.ReactNode
}

/** The map with a pin to drag, and a button to put it where you are. */
export default function PinStep({
  position,
  onPositionChange,
  zoom,
  overlay,
}: PinStepProps) {
  const [locationStatus, setLocationStatus] = useState<LocationStatus>("off")

  const useMyLocation = async () => {
    setLocationStatus("asking")
    const status = await requestCurrentLocation()
    setLocationStatus(status)
    const found = getCurrentLocation().position
    if (status === "on" && found) onPositionChange(found)
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="relative">
        <PinPickerMap
          position={position}
          onPositionChange={onPositionChange}
          zoom={zoom}
          label="Map. Drag the pin, or tap the map, to the spot."
          // Shorter on short phones, so the button below fits without scrolling
          className="h-48 md:h-80 max-md:[@media(min-height:760px)]:h-64"
        />
        {overlay ? (
          <div className="absolute inset-0 z-10 overflow-y-auto rounded-lg border bg-popover">
            {overlay}
          </div>
        ) : (
          <Button
            variant="secondary"
            size="sm"
            onClick={useMyLocation}
            disabled={locationStatus === "asking"}
            className="absolute top-2 left-2 z-10 shadow-md"
          >
            <HugeiconsIcon icon={Location01Icon} aria-hidden="true" />
            {locationStatus === "asking" ? "Finding you…" : "Use my location"}
          </Button>
        )}
      </div>
      <LocationProblem status={locationStatus} onRetry={useMyLocation} />
    </div>
  )
}
