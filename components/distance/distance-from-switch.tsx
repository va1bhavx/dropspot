"use client"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { LOCATION_PROBLEMS } from "@/data/location-problems"
import { useCurrentLocation } from "@/hooks/use-current-location"
import { useDistanceFrom } from "@/hooks/use-distance-from"
import {
  measureFromHere,
  setDistanceFrom,
  type DistanceFrom,
} from "@/lib/distance-from"
import { Home01Icon, Location01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { toast } from "sonner"

const OPTIONS = [
  { value: "home", label: "Home", icon: Home01Icon },
  { value: "here", label: "Here", icon: Location01Icon },
] as const

/** Measure distances from home or from where the person is. Needs a home. */
export default function DistanceFromSwitch() {
  const origin = useDistanceFrom()
  const { status, position } = useCurrentLocation()

  const choose = async (next: DistanceFrom) => {
    if (next === "home" || position) return setDistanceFrom(next)
    const problem = LOCATION_PROBLEMS[await measureFromHere()]
    if (problem)
      toast.error(problem.title, { description: problem.description })
  }

  return (
    <ToggleGroup
      aria-label="Measure distances from"
      value={origin ? [origin.kind] : []}
      onValueChange={([next]) => {
        // Pressing the chosen one again sends an empty list, so ignore it
        if (next) choose(next as DistanceFrom)
      }}
      disabled={status === "asking"}
      className="shrink-0"
    >
      {OPTIONS.map(({ value, label, icon }) => (
        <ToggleGroupItem
          key={value}
          value={value}
          variant="outline"
          size="lg"
          className="px-2 text-xs aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
        >
          <HugeiconsIcon icon={icon} aria-hidden="true" />
          {value === "here" && status === "asking" ? "Finding…" : label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
