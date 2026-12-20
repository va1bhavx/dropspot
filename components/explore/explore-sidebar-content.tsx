"use client"

import DistanceControl from "@/components/distance/distance-control"
import NotificationInvite from "@/components/notifications/notification-invite"
import PlaceList from "@/components/places/place-list"
import PlacePanel from "@/components/places/place-panel"
import EmptyState from "@/components/shared/empty-state"
import FilterChips from "@/components/shared/filter-chips"
import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { VIBE_FILTERS } from "@/data/place-filters"
import {
  clearExploreFilters,
  setExploreFilters,
  useExplore,
} from "@/hooks/use-explore"
import { Search01FreeIcons } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useState } from "react"

export default function ExploreSidebarContent() {
  const { filters, places } = useExplore()
  // The URL updates slightly later, so typing needs its own state
  const [search, setSearch] = useState(filters.search)

  return (
    <PlacePanel>
      <InputGroup className="h-10 shrink-0">
        <InputGroupAddon>
          <HugeiconsIcon
            icon={Search01FreeIcons}
            size={20}
            aria-hidden="true"
          />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          aria-label="Search spots, areas, dishes"
          placeholder="Search spots, areas, dishes..."
          value={search}
          onChange={(event) => {
            setSearch(event.target.value)
            setExploreFilters({ search: event.target.value })
          }}
          className="text-base md:text-sm"
        />
      </InputGroup>

      <FilterChips
        label="Filter by vibe"
        options={VIBE_FILTERS}
        value={filters.vibe}
        onValueChange={(vibe) => setExploreFilters({ vibe })}
      />
      <Separator />

      <ScrollArea className="min-h-0 flex-1 **:data-[slot=scroll-area-scrollbar]:hidden">
        <NotificationInvite />
        <header className="flex items-start justify-between gap-2 px-2 pb-2">
          <div>
            <h1 className="text-sm font-medium">Our Hyderabad picks</h1>
            <p className="text-xs text-muted-foreground">
              Tap the bookmark or tick to start your own map.
            </p>
          </div>
          <DistanceControl />
        </header>
        {places.length > 0 ? (
          <PlaceList
            key={`${filters.vibe}-${filters.search}`}
            places={places}
          />
        ) : (
          <EmptyState
            title="No places found"
            description="Try another filter or a different search."
          >
            <Button
              variant="outline"
              size="lg"
              onClick={() => {
                setSearch("")
                clearExploreFilters()
              }}
            >
              Clear filters
            </Button>
          </EmptyState>
        )}
      </ScrollArea>
    </PlacePanel>
  )
}
