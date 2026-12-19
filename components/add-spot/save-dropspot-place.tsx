"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { SPOT_STATUSES, type SpotStatus } from "@/data/spot-statuses"
import { useSavedSpots } from "@/hooks/use-saved-spots"
import { getPlaceSummary, type Place } from "@/lib/places"
import { useState } from "react"
import StatusPicker from "./status-picker"

interface SaveDropSpotPlaceProps {
  place: Place
  onBack: () => void
  onSave: (status: SpotStatus) => void
  onView: () => void
}

/** A place that's already on DropSpot: save ours, so there's no copy. */
export default function SaveDropSpotPlace({
  place,
  onBack,
  onSave,
  onView,
}: SaveDropSpotPlaceProps) {
  const savedStatus = useSavedSpots().statuses[place.id]
  const [status, setStatus] = useState<SpotStatus>(savedStatus ?? "want-to-go")
  const savedLabel = SPOT_STATUSES.find(
    ({ value }) => value === savedStatus
  )?.label

  return (
    <div className="flex flex-col gap-5">
      <Item variant="outline">
        <ItemMedia className="size-12 rounded-xl bg-muted text-2xl">
          {place.emoji}
        </ItemMedia>
        <ItemContent className="min-w-0">
          <ItemTitle className="block truncate text-base">
            {place.name}
          </ItemTitle>
          <ItemDescription>{getPlaceSummary(place)}</ItemDescription>
          <Badge variant="secondary" className="mt-1">
            Already on DropSpot
          </Badge>
        </ItemContent>
      </Item>

      {savedLabel ? (
        <p role="status" className="text-sm text-muted-foreground">
          It&apos;s already on your map, as {savedLabel}.
        </p>
      ) : (
        <StatusPicker value={status} onValueChange={setStatus} />
      )}

      <div className="flex gap-2">
        <Button
          variant="outline"
          className="h-10 flex-1 text-sm"
          onClick={onBack}
        >
          Back
        </Button>
        {savedLabel ? (
          <Button className="h-10 flex-1 text-sm" onClick={onView}>
            View it
          </Button>
        ) : (
          <Button
            className="h-10 flex-1 text-sm"
            onClick={() => onSave(status)}
          >
            Save to my map
          </Button>
        )}
      </div>
    </div>
  )
}
