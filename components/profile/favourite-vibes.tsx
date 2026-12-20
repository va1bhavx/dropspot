"use client"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { MAX_FAVOURITE_VIBES, VIBES } from "@/data/place-filters"
import { setFavouriteVibes } from "@/lib/favourite-vibes"
import PageSection from "@/components/shared/page-section"

export const FAVOURITE_VIBES_ID = "favourite-vibes"

interface FavouriteVibesProps {
  favouriteVibes: string[]
}

export default function FavouriteVibes({
  favouriteVibes,
}: FavouriteVibesProps) {
  const isFull = favouriteVibes.length >= MAX_FAVOURITE_VIBES

  return (
    <PageSection
      id={FAVOURITE_VIBES_ID}
      title="Favourite vibes"
      description={`Pick up to ${MAX_FAVOURITE_VIBES}. Explore shows matching places first.`}
    >
      <ToggleGroup
        multiple
        aria-label="Favourite vibes"
        value={favouriteVibes}
        onValueChange={setFavouriteVibes}
        className="w-full flex-wrap"
      >
        {VIBES.map(({ value, label }) => (
          <ToggleGroupItem
            key={value}
            value={value}
            variant="outline"
            disabled={isFull && !favouriteVibes.includes(value)}
            className="h-9 px-3 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            {label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </PageSection>
  )
}
