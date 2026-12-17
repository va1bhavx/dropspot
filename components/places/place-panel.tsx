"use client"

import { closePlace, useSelectedPlace } from "@/hooks/use-selected-place"
import { cn } from "@/lib/utils"
import PlaceDetails from "./place-details"

interface PlacePanelProps {
  children: React.ReactNode
}

/** Shows the open place's details, or the page's own content when none is open. */
export default function PlacePanel({ children }: PlacePanelProps) {
  const selectedPlace = useSelectedPlace()

  return (
    <>
      {selectedPlace && (
        <PlaceDetails
          key={selectedPlace.id}
          place={selectedPlace}
          onBack={closePlace}
        />
      )}
      {/* Hidden, not removed, so lists keep their scroll position */}
      <div
        className={cn("flex h-full flex-col gap-3", selectedPlace && "hidden")}
      >
        {children}
      </div>
    </>
  )
}
