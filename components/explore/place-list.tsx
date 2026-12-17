"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { formatPrice, type Place } from "@/lib/places"

interface PlaceListProps {
  places: Place[]
  onSelect: (id: string) => void
  onClearFilters: () => void
}

export default function PlaceList({
  places,
  onSelect,
  onClearFilters,
}: PlaceListProps) {
  if (places.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>No places found</EmptyTitle>
          <EmptyDescription>
            Try another filter or a different search.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button variant="outline" size="lg" onClick={onClearFilters}>
            Clear filters
          </Button>
        </EmptyContent>
      </Empty>
    )
  }

  return (
    <ItemGroup className="gap-1">
      {places.map((place) => (
        <div key={place.id} role="listitem">
          <Item
            render={<button type="button" onClick={() => onSelect(place.id)} />}
            className="px-2 text-left hover:bg-muted"
          >
            <ItemMedia className="size-10 rounded-lg bg-muted text-lg">
              {place.emoji}
            </ItemMedia>
            <ItemContent className="min-w-0">
              <ItemTitle className="text-sm">{place.name}</ItemTitle>
              <ItemDescription className="line-clamp-1">
                {place.area} · {place.type} · {formatPrice(place.priceLevel)}
              </ItemDescription>
            </ItemContent>
            {place.saved && (
              <ItemActions>
                <Badge variant="secondary">
                  {place.visited ? "Visited" : "Saved"}
                </Badge>
              </ItemActions>
            )}
          </Item>
        </div>
      ))}
    </ItemGroup>
  )
}
