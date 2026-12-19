"use client"

import { Button } from "@/components/ui/button"
import { useCurrentLocation } from "@/hooks/use-current-location"
import { useDistanceTo } from "@/hooks/use-distance-to"
import { useHomeLocation } from "@/hooks/use-home-location"
import { openUrlModal } from "@/hooks/use-url-modal"
import { measureFromHere } from "@/lib/distance-from"
import type { Place } from "@/lib/places"
import { Home01Icon, Location01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import DistanceFromSwitch from "./distance-from-switch"
import LocationProblem from "./location-problem"

interface PlaceDistanceProps {
  place: Place
}

const setHomeButton = (label: string) => (
  <Button variant="outline" size="sm" onClick={() => openUrlModal("set-home")}>
    <HugeiconsIcon icon={Home01Icon} aria-hidden="true" />
    {label}
  </Button>
)

/** How far the place is from home or from the person, or ways to find out. */
export default function PlaceDistance({ place }: PlaceDistanceProps) {
  const { status } = useCurrentLocation()
  const home = useHomeLocation()
  const distance = useDistanceTo(place)

  if (distance) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-muted-foreground">
          <HugeiconsIcon
            icon={distance.from === "home" ? Home01Icon : Location01Icon}
            size={16}
            aria-hidden="true"
          />
          {distance.isFarAway ? (
            distance.from === "home" ? (
              "Far from your home"
            ) : (
              "You're far from Hyderabad"
            )
          ) : (
            <span>
              <span className="font-medium text-foreground">
                {distance.text} from {distance.from === "home" ? "home" : "you"}
              </span>{" "}
              · in a straight line
            </span>
          )}
        </p>
        {home && <DistanceFromSwitch />}
      </div>
    )
  }

  if (status === "asking") {
    return (
      <p role="status" className="text-muted-foreground">
        Finding your location…
      </p>
    )
  }

  if (status !== "off") {
    return (
      <LocationProblem status={status} onRetry={measureFromHere}>
        {setHomeButton("Set your home instead")}
      </LocationProblem>
    )
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-muted-foreground">How far is it?</span>
      <Button variant="outline" size="sm" onClick={measureFromHere}>
        <HugeiconsIcon icon={Location01Icon} aria-hidden="true" />
        Use my location
      </Button>
      {setHomeButton("Set your home")}
    </div>
  )
}
