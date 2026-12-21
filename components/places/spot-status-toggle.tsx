"use client"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { SPOT_STATUSES } from "@/data/spot-statuses"
import { useSavedSpots } from "@/hooks/use-saved-spots"
import type { Place } from "@/lib/places"
import { removeSpot, saveSpot } from "@/lib/saved-spots"
import { HugeiconsIcon } from "@hugeicons/react"
import { toast } from "sonner"

interface SpotStatusToggleProps {
  place: Place
  hasLabels?: boolean
  /** Called when they mark it as visited */
  onVisited?: () => void
}

/** "Want to go" and "Visited" buttons. Pressing the active one removes the spot. */
export default function SpotStatusToggle({
  place,
  hasLabels = false,
  onVisited,
}: SpotStatusToggleProps) {
  const { statuses } = useSavedSpots()
  const savedStatus = statuses[place.id]

  const handleChange = (pressedValues: string[]) => {
    const status = SPOT_STATUSES.find(({ value }) =>
      pressedValues.includes(value)
    )
    if (status) {
      saveSpot(place.id, status.value)
      if (status.value === "visited") onVisited?.()
      return
    }
    const undo = removeSpot(place.id)
    toast(`${place.name} removed from your spots`, {
      action: { label: "Undo", onClick: undo },
    })
  }

  return (
    <ToggleGroup
      aria-label={`Save ${place.name}`}
      value={savedStatus ? [savedStatus] : []}
      onValueChange={handleChange}
      spacing={hasLabels ? 2 : 0.5}
      className={hasLabels ? "w-full" : undefined}
    >
      {SPOT_STATUSES.map(({ value, label, icon }) => (
        <ToggleGroupItem
          key={value}
          value={value}
          variant={hasLabels ? "outline" : "default"}
          aria-label={hasLabels ? undefined : label}
          title={hasLabels ? undefined : label}
          className={
            hasLabels
              ? "h-10 flex-1 text-sm aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
              : "size-10 text-muted-foreground aria-pressed:bg-primary aria-pressed:text-primary-foreground md:size-8"
          }
        >
          <HugeiconsIcon icon={icon} aria-hidden="true" />
          {hasLabels && label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
