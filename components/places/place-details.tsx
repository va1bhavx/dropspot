"use client"

import DirectionsLink from "@/components/distance/directions-link"
import PlaceDistance from "@/components/distance/place-distance"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { useDistanceFrom } from "@/hooks/use-distance-from"
import { openUrlModal } from "@/hooks/use-url-modal"
import {
  formatPrice,
  getGoogleMapsUrl,
  getVibeLabel,
  type Place,
} from "@/lib/places"
import { cn } from "@/lib/utils"
import {
  ArrowLeft01Icon,
  MapsIcon,
  PlusFreeIcons,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import SharePlaceButton from "./share-place-button"
import SpotStatusToggle from "./spot-status-toggle"

interface PlaceDetailsProps {
  place: Place
  onBack: () => void
}

function DetailSection({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-1">
      <h2 className="text-xs font-medium text-muted-foreground">{title}</h2>
      {children}
    </section>
  )
}

export default function PlaceDetails({ place, onBack }: PlaceDetailsProps) {
  const hasDirections = useDistanceFrom() !== null

  return (
    <article className="flex h-full flex-col gap-3 text-sm">
      <div className="flex justify-between">
        <Button variant="ghost" size="lg" onClick={onBack}>
          <HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden="true" />
          Back
        </Button>
        <SharePlaceButton place={place} />
      </div>

      <ScrollArea className="min-h-0 flex-1 **:data-[slot=scroll-area-scrollbar]:hidden">
        <div className="flex flex-col gap-4 px-1 pb-2">
          <header className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="grid size-12 shrink-0 place-items-center rounded-xl bg-muted text-2xl"
            >
              {place.emoji}
            </span>
            <div className="min-w-0">
              <h1 className="font-heading text-lg leading-tight font-medium">
                {place.name}
              </h1>
              <p className="text-muted-foreground">
                {place.area} · {place.type} · {formatPrice(place.priceLevel)}
              </p>
            </div>
          </header>

          <PlaceDistance place={place} />

          <div className="flex flex-wrap gap-1.5">
            {place.vibes.map((vibe) => (
              <Badge key={vibe} variant="outline">
                {getVibeLabel(vibe)}
              </Badge>
            ))}
          </div>

          <div className="flex flex-col gap-2">
            <SpotStatusToggle place={place} hasLabels />
            <Button
              variant="outline"
              onClick={() => openUrlModal("add-to-list")}
              className="h-10 text-sm"
            >
              <HugeiconsIcon icon={PlusFreeIcons} aria-hidden="true" />
              Add to list
            </Button>
          </div>

          <p>{place.description}</p>
          <Separator />

          <DetailSection title="Must try">
            <ul className="list-inside list-disc">
              {place.mustTry.map((dish) => (
                <li key={dish}>{dish}</li>
              ))}
            </ul>
          </DetailSection>
          <DetailSection title="Best time to go">
            <p>{place.bestTime}</p>
          </DetailSection>
          <DetailSection title="Good to know">
            <p>{place.tip}</p>
          </DetailSection>
        </div>
      </ScrollArea>

      <div className="flex gap-2">
        <DirectionsLink place={place} className="flex-1" />
        <a
          href={getGoogleMapsUrl(place)}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            // Once Directions shows, it's the main button and this one steps back
            buttonVariants({ variant: hasDirections ? "outline" : "default" }),
            "h-10 flex-1 text-sm"
          )}
        >
          <HugeiconsIcon icon={MapsIcon} aria-hidden="true" />
          {hasDirections ? "Google Maps" : "Open in Google Maps"}
        </a>
      </div>
    </article>
  )
}
