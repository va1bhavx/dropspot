"use client"

import PlaceList from "@/components/places/place-list"
import EmptyState from "@/components/shared/empty-state"
import FilterChips from "@/components/shared/filter-chips"
import { Button } from "@/components/ui/button"
import { SPOT_STATUSES } from "@/data/spot-statuses"
import { setStatusFilter, type StatusFilter } from "@/hooks/use-collections"
import type { Place } from "@/lib/places"
import ExploreLink from "@/components/places/explore-link"

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  ...SPOT_STATUSES,
]

interface SavedSpotsViewProps {
  places: Place[]
  statusFilter: StatusFilter
  hasSavedSpots: boolean
}

export default function SavedSpotsView({
  places,
  statusFilter,
  hasSavedSpots,
}: SavedSpotsViewProps) {
  if (!hasSavedSpots) {
    return (
      <EmptyState
        title="Start your map"
        description="Save a few of our picks. You don't need a link or a screenshot."
      >
        <ExploreLink />
      </EmptyState>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <FilterChips
        label="Filter by status"
        options={STATUS_FILTERS}
        value={statusFilter}
        onValueChange={setStatusFilter}
      />
      {places.length > 0 ? (
        <PlaceList key={statusFilter} places={places} />
      ) : (
        <EmptyState
          title="Nothing here yet"
          description="None of your spots have this status."
        >
          <Button
            variant="outline"
            size="lg"
            onClick={() => setStatusFilter("all")}
          >
            Show all spots
          </Button>
        </EmptyState>
      )}
    </div>
  )
}
