"use client"

import { Badge } from "@/components/ui/badge"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { Spinner } from "@/components/ui/spinner"
import { useSavedSpots } from "@/hooks/use-saved-spots"
import type { MapSearchResponse, MapSearchResult } from "@/lib/map-search"
import { getPlaceSummary, type Place } from "@/lib/places"
import { Location01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

interface SearchResultsProps {
  id: string
  dropSpotPlaces: Place[]
  mapSearch: { response: MapSearchResponse | null; isSearching: boolean }
  onPickPlace: (place: Place) => void
  onPickResult: (result: MapSearchResult) => void
}

const PROBLEMS = {
  "not-set-up":
    "Map search isn't set up yet. Drag the pin, or use your location.",
  busy: "Map search is busy right now. Drag the pin, or use your location.",
  "too-many": "That's a lot of searches. Wait a minute, or drag the pin.",
}

const CREDITS = {
  geoapify: { label: "Powered by Geoapify", href: "https://www.geoapify.com/" },
  locationiq: {
    label: "Search by LocationIQ.com",
    href: "https://locationiq.com/",
  },
}

function ResultButton({
  onClick,
  children,
}: {
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <Item
      role="listitem"
      size="sm"
      className="hover:bg-muted"
      render={
        <button type="button" onClick={onClick} className="w-full text-left" />
      }
    >
      {children}
    </Item>
  )
}

/** DropSpot's places first, then places and areas from the map. */
export default function SearchResults({
  id,
  dropSpotPlaces,
  mapSearch: { response, isSearching },
  onPickPlace,
  onPickResult,
}: SearchResultsProps) {
  const { statuses } = useSavedSpots()
  const results = response?.results ?? []

  return (
    <div id={id} className="flex flex-col gap-3 p-1">
      {dropSpotPlaces.length > 0 && (
        <section aria-label="On DropSpot" className="flex flex-col gap-1">
          <h3 className="px-2 text-xs font-medium text-muted-foreground">
            On DropSpot
          </h3>
          <ItemGroup className="gap-0.5">
            {dropSpotPlaces.map((place) => (
              <ResultButton key={place.id} onClick={() => onPickPlace(place)}>
                <ItemMedia className="size-9 rounded-lg bg-muted text-base">
                  {place.emoji}
                </ItemMedia>
                <ItemContent className="min-w-0">
                  <ItemTitle className="block truncate">{place.name}</ItemTitle>
                  <ItemDescription className="line-clamp-1">
                    {getPlaceSummary(place)}
                  </ItemDescription>
                </ItemContent>
                {statuses[place.id] && <Badge variant="secondary">Saved</Badge>}
              </ResultButton>
            ))}
          </ItemGroup>
        </section>
      )}

      <section aria-label="On the map" className="flex flex-col gap-1">
        <h3 className="px-2 text-xs font-medium text-muted-foreground">
          On the map
        </h3>
        {isSearching && (
          <p className="flex items-center gap-2 px-2 py-1.5 text-sm text-muted-foreground">
            <Spinner aria-label="Searching the map" />
            Searching the map…
          </p>
        )}
        {response?.problem && (
          <p
            role="status"
            className="px-2 py-1.5 text-sm text-muted-foreground"
          >
            {PROBLEMS[response.problem]}
          </p>
        )}
        {response && !response.problem && results.length === 0 && (
          <p
            role="status"
            className="px-2 py-1.5 text-sm text-muted-foreground"
          >
            Nothing found on the map. Try the area&apos;s name, or drag the pin.
          </p>
        )}
        {results.length > 0 && (
          <ItemGroup className="gap-0.5">
            {results.map((result) => (
              <ResultButton
                key={result.id}
                onClick={() => onPickResult(result)}
              >
                <ItemMedia className="size-9 rounded-lg bg-muted">
                  <HugeiconsIcon
                    icon={Location01Icon}
                    size={16}
                    aria-hidden="true"
                  />
                </ItemMedia>
                <ItemContent className="min-w-0">
                  <ItemTitle className="block truncate">
                    {result.name}
                  </ItemTitle>
                  <ItemDescription className="line-clamp-1">
                    {result.address}
                  </ItemDescription>
                </ItemContent>
              </ResultButton>
            ))}
          </ItemGroup>
        )}
        {response?.source && (
          <p className="px-2 text-[11px] text-muted-foreground">
            <a
              href={CREDITS[response.source].href}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2"
            >
              {CREDITS[response.source].label}
            </a>{" "}
            · © OpenStreetMap contributors
          </p>
        )}
      </section>
    </div>
  )
}
