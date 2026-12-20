"use client"

import { Button } from "@/components/ui/button"
import { useIsMobile } from "@/hooks/use-mobile"
import { openUrlModal } from "@/hooks/use-url-modal"
import { getPlaceShare } from "@/lib/place-share"
import type { Place } from "@/lib/places"
import { Share01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

interface SharePlaceButtonProps {
  place: Place
}

/**
 * Opens the phone's own share menu, which lists every app on it. Bigger
 * screens, and phones without that menu, get our share window.
 */
export default function SharePlaceButton({ place }: SharePlaceButtonProps) {
  const isMobile = useIsMobile()

  const share = async () => {
    if (!isMobile || !navigator.share) return openUrlModal("share-place")

    const { title, message, url } = getPlaceShare(place)
    try {
      await navigator.share({ title, text: message, url })
    } catch (error) {
      // "AbortError" means the person closed the menu without sharing
      if (error instanceof DOMException && error.name === "AbortError") return
      openUrlModal("share-place")
    }
  }

  return (
    <Button
      variant="ghost"
      size="lg"
      aria-label={`Share ${place.name}`}
      onClick={share}
    >
      <HugeiconsIcon icon={Share01Icon} aria-hidden="true" />
      Share
    </Button>
  )
}
