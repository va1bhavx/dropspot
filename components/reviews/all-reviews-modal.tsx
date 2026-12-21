"use client"

import InfiniteList from "@/components/shared/infinite-list"
import ResponsiveModal from "@/components/shared/responsive-modal"
import { useUrlModal } from "@/hooks/use-url-modal"
import type { PlaceReviews } from "@/lib/server/reviews"
import ReviewCard from "./review-card"

interface AllReviewsModalProps {
  placeName: string
  data: PlaceReviews | "loading" | "failed"
}

export default function AllReviewsModal({
  placeName,
  data,
}: AllReviewsModalProps) {
  const { isOpen, close } = useUrlModal("all-reviews")

  return (
    <ResponsiveModal
      open={isOpen && typeof data === "object"}
      onClose={close}
      title={`Reviews of ${placeName}`}
      description="Newest first."
    >
      {typeof data === "object" && (
        <InfiniteList items={data.reviews}>
          {(shownReviews) => (
            <ul className="flex flex-col gap-2">
              {shownReviews.map((review) => (
                <li key={review.id}>
                  <ReviewCard review={review} />
                </li>
              ))}
            </ul>
          )}
        </InfiniteList>
      )}
    </ResponsiveModal>
  )
}
