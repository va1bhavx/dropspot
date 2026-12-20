"use client"

import ResponsiveModal from "@/components/shared/responsive-modal"
import { Button } from "@/components/ui/button"
import { useSelectedPlace } from "@/hooks/use-selected-place"
import { useUrlModal } from "@/hooks/use-url-modal"
import { copyText } from "@/lib/copy-text"
import { getPlaceShare, getShareText } from "@/lib/place-share"
import type { Place } from "@/lib/places"
import { BANNER_SIZE, getPlaceBannerPath } from "@/lib/seo"
import { Copy01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Image from "next/image"
import ShareAppList from "./share-app-list"

/** Shows what will be sent, and the apps to send it with. */
export default function SharePlaceModal() {
  const { isOpen, close } = useUrlModal("share-place")
  const place = useSelectedPlace()
  // Someone's own place has no public page to share
  const canShare = place !== null && !place.isOwn

  return (
    <ResponsiveModal
      open={isOpen && canShare}
      onClose={close}
      title={place ? `Share ${place.name}` : "Share"}
    >
      {canShare && <SharePreview place={place} />}
    </ResponsiveModal>
  )
}

function SharePreview({ place }: { place: Place }) {
  const share = getPlaceShare(place)

  return (
    // min-w-0 keeps the row of apps from stretching the window
    <div className="flex min-w-0 flex-col gap-4">
      <Image
        src={getPlaceBannerPath(place.id)}
        {...BANNER_SIZE}
        // Already made at this size, so there is nothing to optimise
        unoptimized
        alt={`The picture people see with the link to ${place.name}`}
        className="aspect-1200/630 h-auto w-full rounded-xl border bg-muted object-cover text-xs"
      />

      <div className="flex flex-col gap-2 rounded-xl bg-muted p-3 text-sm">
        <p className="whitespace-pre-line">{share.message}</p>
        <p className="font-medium break-all">{share.url}</p>
        <Button
          variant="outline"
          className="h-9 self-start text-sm"
          onClick={() =>
            copyText(getShareText(share), "Message and link copied")
          }
        >
          <HugeiconsIcon icon={Copy01Icon} aria-hidden="true" />
          Copy message and link
        </Button>
      </div>

      <ShareAppList share={share} />
    </div>
  )
}
