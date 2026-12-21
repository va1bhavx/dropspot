"use client"

import DirectionsLink from "@/components/distance/directions-link"
import PlaceDistance from "@/components/distance/place-distance"
import PlaceReviews from "@/components/reviews/place-reviews"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { useDistanceFrom } from "@/hooks/use-distance-from"
import { usePlaceReviews } from "@/hooks/use-place-reviews"
import { openUrlModal } from "@/hooks/use-url-modal"
import { formatDate } from "@/lib/format-date"
import { isWebLink } from "@/lib/my-place-rules"
import {
  getGoogleMapsUrl,
  getPlaceSummary,
  getVibeLabel,
  type Place,
} from "@/lib/places"
import { toTitleCase } from "@/lib/title-case"
import { cn } from "@/lib/utils"
import {
  ArrowLeft01Icon,
  Link01Icon,
  MapsIcon,
  PlusFreeIcons,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { toast } from "sonner"
import SharePlaceButton from "./share-place-button"
import SpotStatusToggle from "./spot-status-toggle"
import SuggestToDropSpot from "./suggest-to-dropspot"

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
  // Checked again here, because a guest's places come from their own browser
  const sourceLink =
    place.sourceLink && isWebLink(place.sourceLink) ? place.sourceLink : null

  // Someone's own place is private, so there's nobody to review it
  const placeReviews = usePlaceReviews(place.isOwn ? null : place.id)
  const hasReviewed =
    typeof placeReviews.data === "object" && placeReviews.data.own !== null

  const askHowItWas = () => {
    if (place.isOwn || hasReviewed) return
    toast(`How was ${place.name}?`, {
      action: {
        label: "Review it",
        onClick: () => openUrlModal("write-review"),
      },
    })
  }

  return (
    <article className="flex h-full flex-col gap-3 text-sm">
      <div className="flex justify-between">
        <Button variant="ghost" size="lg" onClick={onBack}>
          <HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden="true" />
          Back
        </Button>
        {/* Someone's own place has no public page to share */}
        {!place.isOwn && <SharePlaceButton place={place} />}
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
              <p className="text-muted-foreground">{getPlaceSummary(place)}</p>
              {place.isOwn && (
                <Badge variant="secondary" className="mt-1.5">
                  Only you can see this spot
                </Badge>
              )}
            </div>
          </header>

          <PlaceDistance place={place} />

          {place.vibes.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {place.vibes.map((vibe) => (
                <Badge key={vibe} variant="outline">
                  {getVibeLabel(vibe)}
                </Badge>
              ))}
            </div>
          )}

          <div className="flex flex-col gap-2">
            <SpotStatusToggle place={place} hasLabels onVisited={askHowItWas} />
            <Button
              variant="outline"
              onClick={() => openUrlModal("add-to-list")}
              className="h-10 text-sm"
            >
              <HugeiconsIcon icon={PlusFreeIcons} aria-hidden="true" />
              Add to list
            </Button>
          </div>

          {sourceLink && (
            <a
              href={sourceLink}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-10 text-sm"
              )}
            >
              <HugeiconsIcon icon={Link01Icon} aria-hidden="true" />
              Open the post you saved it from
            </a>
          )}

          {place.isOwn && <SuggestToDropSpot placeId={place.id} />}

          {place.isOwn ? (
            place.description && (
              <DetailSection title="Your note">
                <p className="whitespace-pre-line">{place.description}</p>
              </DetailSection>
            )
          ) : (
            <>
              <p>{place.description}</p>
              <Separator />
            </>
          )}

          {place.mustTry.length > 0 && (
            <DetailSection title="Must try">
              <ul className="list-inside list-disc">
                {place.mustTry.map((dish) => (
                  <li key={dish}>{dish}</li>
                ))}
              </ul>
            </DetailSection>
          )}
          {place.bestTime && (
            <DetailSection title="Best time to go">
              <p>{place.bestTime}</p>
            </DetailSection>
          )}
          {place.tip && (
            <DetailSection title="Good to know">
              <p>{place.tip}</p>
            </DetailSection>
          )}
          {place.howToFind && (
            <DetailSection title="How to find it">
              <p>{place.howToFind}</p>
            </DetailSection>
          )}
          {place.nearbyPlaces && place.nearbyPlaces.length > 0 && (
            <DetailSection title="Famous places nearby">
              <ul className="list-inside list-disc">
                {place.nearbyPlaces.map((name) => (
                  <li key={name}>{toTitleCase(name)}</li>
                ))}
              </ul>
            </DetailSection>
          )}
          {place.checkedAt && (
            <p className="text-xs text-muted-foreground">
              Checked by DropSpot on {formatDate(place.checkedAt)}
            </p>
          )}
          {!place.isOwn && (
            <>
              <Separator />
              <PlaceReviews place={place} {...placeReviews} />
            </>
          )}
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
