"use client"

import { Button, buttonVariants } from "@/components/ui/button"
import { openUrlModal } from "@/hooks/use-url-modal"
import { usePlaceStatusChange } from "@/hooks/use-place-status-change"
import type { PlaceStatus } from "@/lib/server/admin-places"
import { getPlacePath } from "@/lib/seo"
import { LinkSquare02Icon, Tick02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

interface PlaceStatusActionsProps {
  placeId: string
  status: PlaceStatus
  canPublish: boolean
}

/** The buttons beside a place's name: view it, mark it checked, close it or reopen it. */
export default function PlaceStatusActions({
  placeId,
  status,
  canPublish,
}: PlaceStatusActionsProps) {
  const { isChanging, changeStatus } = usePlaceStatusChange(placeId)

  return (
    <>
      {status === "published" && (
        <a
          href={getPlacePath(placeId)}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ variant: "outline", className: "h-9" })}
        >
          <HugeiconsIcon icon={LinkSquare02Icon} aria-hidden="true" />
          View on site
        </a>
      )}
      {canPublish && status === "published" && (
        <Button
          variant="outline"
          className="h-9"
          disabled={isChanging}
          onClick={() => changeStatus("check")}
        >
          <HugeiconsIcon icon={Tick02Icon} aria-hidden="true" />
          Mark as checked
        </Button>
      )}
      {canPublish && status !== "closed" && (
        <Button
          variant="destructive"
          className="h-9"
          onClick={() => openUrlModal("close-place")}
        >
          Close this place
        </Button>
      )}
      {canPublish && status === "closed" && (
        <Button
          variant="outline"
          className="h-9"
          disabled={isChanging}
          onClick={() => changeStatus("reopen")}
        >
          {isChanging ? "Reopening…" : "Reopen as a draft"}
        </Button>
      )}
    </>
  )
}
