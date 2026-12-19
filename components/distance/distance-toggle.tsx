"use client"

import { Toggle } from "@/components/ui/toggle"
import { LOCATION_PROBLEMS } from "@/data/location-problems"
import { useCurrentLocation } from "@/hooks/use-current-location"
import { turnOffCurrentLocation } from "@/lib/current-location"
import { measureFromHere } from "@/lib/distance-from"
import { Location01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { toast } from "sonner"

/** Turns distances from the person's location on and off, for people without a home set. */
export default function DistanceToggle() {
  const { status } = useCurrentLocation()
  const isOn = status === "on"

  const turnOn = async () => {
    const problem = LOCATION_PROBLEMS[await measureFromHere()]
    if (problem)
      toast.error(problem.title, { description: problem.description })
  }

  return (
    <Toggle
      variant="outline"
      size="lg"
      pressed={isOn}
      disabled={status === "asking"}
      onPressedChange={(isPressed) =>
        isPressed ? turnOn() : turnOffCurrentLocation()
      }
      aria-label={isOn ? "Hide distances" : "Show how far each place is"}
      className="shrink-0 text-xs aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
    >
      <HugeiconsIcon icon={Location01Icon} aria-hidden="true" />
      {status === "asking" ? "Finding you…" : "Distances"}
    </Toggle>
  )
}
