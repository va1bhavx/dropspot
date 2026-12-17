"use client"

import { Button } from "@/components/ui/button"
import type { Place } from "@/lib/places"
import { getPlacePath } from "@/lib/seo"
import { shareLink } from "@/lib/share-link"
import { Share01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

interface SharePlaceButtonProps {
  place: Place
}

export default function SharePlaceButton({ place }: SharePlaceButtonProps) {
  return (
    <Button
      variant="ghost"
      size="lg"
      aria-label={`Share ${place.name}`}
      onClick={() =>
        shareLink(`${place.name}, ${place.area}`, getPlacePath(place.id))
      }
    >
      <HugeiconsIcon icon={Share01Icon} aria-hidden="true" />
      Share
    </Button>
  )
}
