"use client"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/components/ui/item"
import { useMyPlaces } from "@/hooks/use-my-places"
import { useSavedSpots } from "@/hooks/use-saved-spots"
import { authClient } from "@/lib/auth-client"
import { getLoginPath } from "@/lib/login-path"
import { suggestMyPlace } from "@/lib/my-places"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTransition } from "react"
import { toast } from "sonner"

interface SuggestToDropSpotProps {
  /** The id of one of their own places */
  placeId: string
}

/** Lets someone send one of their own places to the team to add. */
export default function SuggestToDropSpot({ placeId }: SuggestToDropSpotProps) {
  const myPlace = useMyPlaces().find((place) => place.id === placeId)
  const status = useSavedSpots().statuses[placeId]
  const { data: session, isPending } = authClient.useSession()
  const pathname = usePathname()
  const [isSending, startSending] = useTransition()

  // A declined suggestion just stays private, so there's nothing to show
  if (!myPlace || !status || isPending || myPlace.suggestion === "declined") {
    return null
  }

  if (myPlace.suggestion === "waiting") {
    return (
      <Item variant="muted" size="sm">
        <ItemContent>
          <ItemTitle>Suggested to DropSpot</ItemTitle>
          <ItemDescription>
            Waiting for a check. We&apos;ll email you if it&apos;s added.
          </ItemDescription>
        </ItemContent>
      </Item>
    )
  }

  const suggest = () =>
    startSending(async () => {
      const { error } = await suggestMyPlace(myPlace, status)
      if (error) toast.error(error)
      else toast.success("Suggested. We'll email you if it's added.")
    })

  return (
    <Item variant="outline" size="sm">
      <ItemContent>
        <ItemTitle>Is it a hidden gem?</ItemTitle>
        <ItemDescription>
          Suggest it, and our team may add it for everyone. Your note stays
          private.
        </ItemDescription>
      </ItemContent>
      <ItemActions>
        {session ? (
          <Button size="sm" disabled={isSending} onClick={suggest}>
            {isSending ? "Sending…" : "Suggest"}
          </Button>
        ) : (
          <Link
            href={getLoginPath(`${pathname}?place=${placeId}`)}
            className={buttonVariants({ size: "sm", variant: "outline" })}
          >
            Log in to suggest
          </Link>
        )}
      </ItemActions>
    </Item>
  )
}
