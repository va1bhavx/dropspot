import { authClient } from "@/lib/auth-client"
import type { PlaceReviews } from "@/lib/server/reviews"
import { useCallback, useEffect, useState } from "react"

export function getReviewsUrl(placeId: string) {
  return `/api/places/${encodeURIComponent(placeId)}/reviews`
}

/**
 * A place's reviews, loaded when it's opened. Pass null for a place that has
 * none. Give the caller a `key` per place, so one never shows another's.
 */
export function usePlaceReviews(placeId: string | null) {
  const { data: session, isPending } = authClient.useSession()
  const userId = session?.user.id
  const [data, setData] = useState<PlaceReviews | "loading" | "failed">(
    "loading"
  )

  const reload = useCallback(
    (signal?: AbortSignal) => {
      if (!placeId) return
      fetch(getReviewsUrl(placeId), { cache: "no-store", signal })
        .then((reply) => (reply.ok ? reply.json() : "failed"))
        .then(setData)
        .catch(() => {
          if (!signal?.aborted) setData("failed")
        })
    },
    [placeId]
  )

  // Loads again after logging in or out, because their own review is marked
  useEffect(() => {
    if (isPending) return
    const controller = new AbortController()
    reload(controller.signal)
    return () => controller.abort()
  }, [isPending, userId, reload])

  return { data, reload: () => reload() }
}
