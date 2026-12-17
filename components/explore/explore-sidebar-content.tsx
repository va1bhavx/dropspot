"use client"

import FilterChips from "@/components/shared/filter-chips"
import TabView from "@/components/shared/tab-view"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { SOURCE_FILTERS, VIBE_FILTERS } from "@/data/place-filters"
import {
  clearExploreFilters,
  closePlace,
  openPlace,
  setExploreFilters,
  useExplore,
} from "@/hooks/use-explore"
import { cn } from "@/lib/utils"
import { Search01FreeIcons } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useState } from "react"
import PlaceDetails from "./place-details"
import PlaceList from "./place-list"

export default function ExploreSidebarContent() {
  const { filters, places, selectedPlace } = useExplore()
  // The URL updates slightly later, so typing needs its own state
  const [search, setSearch] = useState(filters.search)

  const placeList = (
    <PlaceList
      places={places}
      onSelect={openPlace}
      onClearFilters={() => {
        setSearch("")
        clearExploreFilters()
      }}
    />
  )

  return (
    <>
      {selectedPlace && (
        <PlaceDetails
          key={selectedPlace.id}
          place={selectedPlace}
          onBack={closePlace}
        />
      )}

      {/* Hidden, not removed, so the list keeps its scroll position */}
      <div
        className={cn("flex h-full flex-col gap-3", selectedPlace && "hidden")}
      >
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
          <TabView
            label="Choose which places to show"
            tabs={SOURCE_FILTERS.map((source) => ({
              ...source,
              content: placeList,
            }))}
            value={filters.source}
            onValueChange={(source) => setExploreFilters({ source })}
          />
        </ScrollArea>
      </div>
    </>
  )
}
