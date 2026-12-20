"use client"

import EmptyState from "@/components/shared/empty-state"
import InfiniteList from "@/components/shared/infinite-list"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { openList } from "@/hooks/use-collections"
import { useAllPlaces } from "@/hooks/use-all-places"
import { findPlaces } from "@/lib/places"
import type { SpotList } from "@/lib/local-data"
import { formatSpotCount } from "@/lib/saved-spots"
import { Folder01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

interface ListOverviewProps {
  lists: SpotList[]
}

export default function ListOverview({ lists }: ListOverviewProps) {
  const allPlaces = useAllPlaces()

  if (lists.length === 0) {
    return (
      <EmptyState
        title="No lists yet"
        description="Group your spots, such as date nights or work cafes. Start with New list above."
      />
    )
  }

  return (
    <InfiniteList items={lists}>
      {(shownLists) => (
        <ItemGroup className="gap-2">
          {shownLists.map((list) => {
            const [firstPlace] = findPlaces(allPlaces, list.placeIds)
            return (
              <div key={list.id} role="listitem">
                <Item
                  variant="outline"
                  render={
                    <button type="button" onClick={() => openList(list.id)} />
                  }
                  className="flex-nowrap text-left hover:bg-muted"
                >
                  <ItemMedia className="size-10 rounded-lg bg-muted text-lg">
                    {firstPlace?.emoji ?? (
                      <HugeiconsIcon
                        icon={Folder01Icon}
                        size={18}
                        aria-hidden="true"
                      />
                    )}
                  </ItemMedia>
                  <ItemContent className="min-w-0">
                    <ItemTitle className="block max-w-full truncate text-sm">
                      {list.name}
                    </ItemTitle>
                    <ItemDescription>
                      {formatSpotCount(list.placeIds.length)}
                    </ItemDescription>
                  </ItemContent>
                </Item>
              </div>
            )
          })}
        </ItemGroup>
      )}
    </InfiniteList>
  )
}
