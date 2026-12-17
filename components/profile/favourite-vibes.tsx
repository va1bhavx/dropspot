"use client"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { VIBES } from "@/data/place-filters"
import { favouriteVibesStore, MAX_FAVOURITE_VIBES } from "@/lib/favourite-vibes"
import ProfileSection from "./profile-section"

interface FavouriteVibesProps {
  favouriteVibes: string[]
}

export default function FavouriteVibes({
  favouriteVibes,
}: FavouriteVibesProps) {
  const isFull = favouriteVibes.length >= MAX_FAVOURITE_VIBES

  return (
    <ProfileSection
      title="Favourite vibes"
      description={`Pick up to ${MAX_FAVOURITE_VIBES}. Explore shows matching places first.`}
    >
      <ToggleGroup
        multiple
        aria-label="Favourite vibes"
        value={favouriteVibes}
        onValueChange={favouriteVibesStore.set}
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
    </ProfileSection>
  )
}
