import LinkKeepingParams from "@/components/shared/link-keeping-params"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { formatPrice, getVibeLabel, type Place } from "@/lib/places"
import { Cancel01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

interface PlaceMapCardProps {
  place: Place
  showDetailsLink: boolean
  onClose: () => void
}

/** The larger card that replaces a place's pin when it is selected. */
export default function PlaceMapCard({
  place,
  showDetailsLink,
  onClose,
}: PlaceMapCardProps) {
  return (
    <Card
      size="sm"
      role="group"
      aria-label={place.name}
      className="w-64 gap-2 bg-popover shadow-xl"
    >
      <CardHeader>
        <CardTitle>
          {place.emoji} {place.name}
        </CardTitle>
        <CardDescription>
          {place.area} · {place.type} · {formatPrice(place.priceLevel)}
        </CardDescription>
        <CardAction>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Close ${place.name}`}
            onClick={onClose}
          >
            <HugeiconsIcon icon={Cancel01Icon} aria-hidden="true" />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <p className="truncate">
          <span className="text-muted-foreground">Must try: </span>
          {place.mustTry.join(", ")}
        </p>
        <div className="flex items-center gap-1">
          {place.vibes.slice(0, 2).map((vibe) => (
            <Badge key={vibe} variant="secondary">
              {getVibeLabel(vibe)}
            </Badge>
          ))}
          {showDetailsLink && (
            <LinkKeepingParams
              href="/explore"
              className={buttonVariants({
                variant: "link",
                size: "sm",
                className: "ml-auto",
              })}
            >
              View details
            </LinkKeepingParams>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
