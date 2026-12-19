"use client"

import { Button } from "@/components/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { useHomeLocation } from "@/hooks/use-home-location"
import { usePlaces } from "@/hooks/use-places"
import { openUrlModal } from "@/hooks/use-url-modal"
import { getNearestAreaName } from "@/lib/areas"
import { removeHome } from "@/lib/home-location"
import { Home01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { toast } from "sonner"
import PageSection from "@/components/shared/page-section"

interface HomeLocationProps {
  isLoggedIn: boolean
}

export default function HomeLocation({ isLoggedIn }: HomeLocationProps) {
  const home = useHomeLocation()
  const places = usePlaces()

  if (!home) {
    return (
      <PageSection
        title="Home"
        description="Set your home to see how far each place is from it."
      >
        <Button
          variant="outline"
          className="h-10 text-sm"
          onClick={() => openUrlModal("set-home")}
        >
          <HugeiconsIcon icon={Home01Icon} aria-hidden="true" />
          Set your home
        </Button>
      </PageSection>
    )
  }

  const areaName = getNearestAreaName(home, places)

  return (
    <PageSection
      title="Home"
      description={`Saved ${isLoggedIn ? "to your account" : "only on this device"}, rounded to about 100 m.`}
    >
      <Item variant="outline" className="p-2">
        <ItemMedia className="size-10 rounded-lg bg-muted">
          <HugeiconsIcon icon={Home01Icon} aria-hidden="true" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>
            {areaName ? `Near ${areaName}` : "Outside Hyderabad"}
          </ItemTitle>
          <ItemDescription>
            Places show how far they are from here.
          </ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button
            variant="outline"
            size="sm"
            onClick={() => openUrlModal("set-home")}
          >
            Change
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              removeHome()
              toast("Home removed")
            }}
          >
            Remove
          </Button>
        </ItemActions>
      </Item>
    </PageSection>
  )
}
