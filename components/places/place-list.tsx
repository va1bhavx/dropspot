"use client"

import InfiniteList from "@/components/shared/infinite-list"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { useDistanceTo } from "@/hooks/use-distance-to"
import { openPlace } from "@/hooks/use-selected-place"
import { getPlaceSummary, type Place } from "@/lib/places"
import { getPlacePath } from "@/lib/seo"
import Link from "next/link"
import SpotStatusToggle from "./spot-status-toggle"

interface PlaceListProps {
  places: Place[]
}

/** " · 2.4 km" at the end of a row, once the person's location is on. */
function PlaceListDistance({ place }: { place: Place }) {
  const distance = useDistanceTo(place)
  if (!distance || distance.isFarAway) return null
  return <span className="font-medium text-foreground"> · {distance.text}</span>
}

export default function PlaceList({ places }: PlaceListProps) {
  return (
    <InfiniteList items={places}>
      {(shownPlaces) => (
        <ItemGroup className="gap-1">
          {shownPlaces.map((place) => (
            <Item
              key={place.id}
              role="listitem"
              className="flex-nowrap gap-1 p-0 pr-1 hover:bg-muted"
            >
              {/* A real link, so search engines can find each place's page */}
              <Link
                href={getPlacePath(place.id)}
                prefetch={false}
                onNavigate={(event) => {
                  event.preventDefault()
                  openPlace(place.id)
                }}
                className="flex min-w-0 flex-1 items-center gap-2.5 rounded-md p-2 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
              >
                <ItemMedia className="size-10 rounded-lg bg-muted text-lg">
                  {place.emoji}
                </ItemMedia>
                <ItemContent className="min-w-0">
                  <ItemTitle className="block max-w-full truncate text-sm">
                    {place.name}
                  </ItemTitle>
                  <ItemDescription className="line-clamp-1">
                    {getPlaceSummary(place)}
                    <PlaceListDistance place={place} />
                  </ItemDescription>
                </ItemContent>
              </Link>
              <SpotStatusToggle place={place} />
            </Item>
          ))}
        </ItemGroup>
      )}
    </InfiniteList>
  )
}
