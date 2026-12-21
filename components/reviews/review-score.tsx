import { MIN_REVIEWS_FOR_SCORE } from "@/lib/review-rules"
import type { PlaceReviews } from "@/lib/server/reviews"

interface ReviewScoreProps {
  score: PlaceReviews["score"]
  topDishes: PlaceReviews["topDishes"]
}

/** How many people say it's worth it, and what they recommend. */
export default function ReviewScore({ score, topDishes }: ReviewScoreProps) {
  if (!score) {
    return (
      <p className="text-xs text-muted-foreground">
        A score shows after {MIN_REVIEWS_FOR_SCORE} reviews.
      </p>
    )
  }

  return (
    <div>
      <p className="font-medium">
        <span aria-hidden="true">👍</span> {score.worthIt} of {score.total} say
        it&apos;s worth it
      </p>
      {topDishes.length > 0 && (
        <p className="text-xs text-muted-foreground">
          Most recommended:{" "}
          {topDishes.map(({ dish, total }) => `${dish} (${total})`).join(", ")}
        </p>
      )}
    </div>
  )
}
