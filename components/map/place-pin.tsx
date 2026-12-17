"use client"

import { SPOT_STATUSES } from "@/data/spot-statuses"
import { useSavedSpots } from "@/hooks/use-saved-spots"
import type { Place } from "@/lib/places"
import { HugeiconsIcon } from "@hugeicons/react"

interface PlacePinProps {
  place: Place
  onSelect: (id: string) => void
}

export default function PlacePin({ place, onSelect }: PlacePinProps) {
  const { statuses } = useSavedSpots()
  const status = SPOT_STATUSES.find(({ value }) => value === statuses[place.id])

  return (
    <button
      type="button"
      aria-label={`${place.name} in ${place.area}${status ? `, ${status.label}` : ""}`}
      onClick={() => onSelect(place.id)}
      className="flex items-center gap-1.5 rounded-full border border-border bg-popover/95 px-2.5 py-1.5 text-[11px] font-semibold text-popover-foreground shadow-md transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
    >
      <span aria-hidden="true">{place.emoji}</span>
      <span className="max-w-32 truncate">{place.name}</span>
      {status && (
        <HugeiconsIcon
          icon={status.icon}
          size={12}
          strokeWidth={2.5}
          aria-hidden="true"
        />
      )}
    </button>
  )
}
