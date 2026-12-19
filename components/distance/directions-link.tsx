"use client"

import { buttonVariants } from "@/components/ui/button"
import { useDistanceFrom } from "@/hooks/use-distance-from"
import { getDirectionsUrl, type Place } from "@/lib/places"
import { cn } from "@/lib/utils"
import { Route01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

interface DirectionsLinkProps {
  place: Place
  className?: string
}

/** Opens Google Maps' route from home or from the person. Hidden until one is known. */
export default function DirectionsLink({
  place,
  className,
}: DirectionsLinkProps) {
  const origin = useDistanceFrom()
  if (!origin) return null

  return (
    <a
      href={getDirectionsUrl(origin.position, place)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Directions from ${origin.kind === "home" ? "home" : "where you are"}, in Google Maps`}
      className={cn(buttonVariants(), "h-10 text-sm", className)}
    >
      <HugeiconsIcon icon={Route01Icon} aria-hidden="true" />
      Directions
    </a>
  )
}
