"use client"

import PlaceList from "@/components/places/place-list"
import EmptyState from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { closeList } from "@/hooks/use-collections"
import { openUrlModal } from "@/hooks/use-url-modal"
import type { Place } from "@/lib/places"
import type { SpotList } from "@/lib/local-data"
import { formatSpotCount } from "@/lib/saved-spots"
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import ExploreLink from "@/components/places/explore-link"

interface ListDetailsProps {
  list: SpotList
  places: Place[]
}

export default function ListDetails({ list, places }: ListDetailsProps) {
  return (
    <>
      <div className="flex justify-between">
        <Button variant="ghost" size="lg" onClick={closeList}>
          <HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden="true" />
          Collections
        </Button>
        <Button
          variant="outline"
          size="lg"
          onClick={() => openUrlModal("edit-list")}
        >
          Edit list
        </Button>
      </div>
      <header className="px-2">
        <h1 className="text-base font-medium break-words">{list.name}</h1>
        <p className="text-xs text-muted-foreground">
          {formatSpotCount(places.length)}
        </p>
      </header>
      <Separator />

      <ScrollArea className="min-h-0 flex-1 **:data-[slot=scroll-area-scrollbar]:hidden">
        {places.length > 0 ? (
          <PlaceList places={places} />
        ) : (
          <EmptyState
            title="This list is empty"
            description="Open any place and choose Add to list."
          >
            <ExploreLink />
          </EmptyState>
        )}
      </ScrollArea>
    </>
  )
}
