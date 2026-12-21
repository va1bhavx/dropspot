"use client"

import ResponsiveModal from "@/components/shared/responsive-modal"
import { Skeleton } from "@/components/ui/skeleton"
import { useUrlModal } from "@/hooks/use-url-modal"
import { authClient } from "@/lib/auth-client"
import type { Place } from "@/lib/places"
import { getPlacePath } from "@/lib/seo"
import type { PlaceReviews } from "@/lib/server/reviews"
import LogInToReview from "./log-in-to-review"
import ReviewForm from "./review-form"

interface WriteReviewModalProps {
  place: Place
  data: PlaceReviews | "loading" | "failed"
  /** Called after their review is saved or deleted */
  onChanged: () => void
}

export default function WriteReviewModal({
  place,
  data,
  onChanged,
}: WriteReviewModalProps) {
  const { isOpen, close } = useUrlModal("write-review")
  const { data: session, isPending } = authClient.useSession()
  const finish = () => {
    close()
    onChanged()
  }

  return (
    <ResponsiveModal
      open={isOpen}
      onClose={close}
      title={`How was ${place.name}?`}
      description="Only review places you've been to."
    >
      {isPending || (session && data === "loading") ? (
        <Skeleton className="h-64" />
      ) : !session ? (
        <LogInToReview
          title="Log in to review it"
          description="It keeps reviews real: one from each person."
          nextPath={`${getPlacePath(place.id)}?modal=write-review`}
        />
      ) : (
        <ReviewForm
          place={place}
          own={typeof data === "object" ? data.own : null}
          accountName={session.user.name}
          onCancel={close}
          onDone={finish}
        />
      )}
    </ResponsiveModal>
  )
}
