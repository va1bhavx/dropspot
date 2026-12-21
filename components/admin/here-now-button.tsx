"use client"

import { Button } from "@/components/ui/button"
import { LOCATION_PROBLEMS } from "@/data/location-problems"
import {
  getCurrentLocation,
  requestCurrentLocation,
} from "@/lib/current-location"
import type { Coordinates } from "@/lib/distance"
import { Location01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useState } from "react"
import { toast } from "sonner"

/** Less exact than this, and the pin could be on the wrong building */
const EXACT_METRES = 25

interface HereNowButtonProps {
  onPositionChange: (position: Coordinates) => void
}

/** Puts the pin where the team member is standing. */
export default function HereNowButton({
  onPositionChange,
}: HereNowButtonProps) {
  const [isAsking, setIsAsking] = useState(false)

  const handleClick = async () => {
    setIsAsking(true)
    const status = await requestCurrentLocation()
    setIsAsking(false)

    const { position, accuracyMetres } = getCurrentLocation()
    if (status !== "on" || !position) {
      const problem = LOCATION_PROBLEMS[status]
      toast.error(problem?.title ?? "Couldn't find your location", {
        description: problem?.description,
      })
      return
    }

    onPositionChange(position)
    const metres = Math.max(1, Math.round(accuracyMetres ?? 0))
    if (accuracyMetres !== null && accuracyMetres <= EXACT_METRES) {
      toast.success(`Pin moved to you, within about ${metres} m`)
    } else {
      toast.warning("The pin is only roughly where you are", {
        description: `It could be ${metres} m off. Drag it onto the right building.`,
      })
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="h-9"
      disabled={isAsking}
      onClick={handleClick}
    >
      <HugeiconsIcon icon={Location01Icon} aria-hidden="true" />
      {isAsking ? "Finding you…" : "I'm here now"}
    </Button>
  )
}
