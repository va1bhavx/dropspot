"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { openReportReview } from "@/hooks/use-report-review"
import { openUrlModal } from "@/hooks/use-url-modal"
import { formatDate } from "@/lib/format-date"
import { VERDICT_EMOJIS, VERDICT_LABELS } from "@/lib/review-rules"
import type { PublicReview } from "@/lib/server/reviews"
import { UserIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

interface ReviewCardProps {
  review: PublicReview
}

/** One person's review, with a button to edit their own or report another's. */
export default function ReviewCard({ review }: ReviewCardProps) {
  const name = review.authorName ?? "A DropSpot user"
  const picks = review.ownPick
    ? [...review.dishes, review.ownPick]
    : review.dishes

  return (
    <article className="flex h-full flex-col gap-2 rounded-xl border bg-card p-3 text-sm">
      <div className="flex items-center gap-2">
        <Avatar>
          {review.authorImage && (
            <AvatarImage src={review.authorImage} alt="" />
          )}
          <AvatarFallback>
            {review.authorName?.[0].toUpperCase() ?? (
              <HugeiconsIcon icon={UserIcon} size={14} aria-hidden="true" />
            )}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-medium">
            {review.isMine ? "You" : name}
          </h3>
          <p className="text-xs text-muted-foreground">
            {formatDate(review.createdAt)}
          </p>
        </div>
        {review.isTeam && <Badge variant="outline">DropSpot team</Badge>}
      </div>

      <p className="font-medium">
        <span aria-hidden="true">{VERDICT_EMOJIS[review.verdict]}</span>{" "}
        {VERDICT_LABELS[review.verdict]}
      </p>
      {picks.length > 0 && (
        <p className="wrap-anywhere text-muted-foreground">
          Recommends {picks.join(", ")}
        </p>
      )}
      {review.tip && <p className="wrap-anywhere">{review.tip}</p>}
      {review.isHidden && (
        <p className="rounded-lg bg-muted p-2 text-xs">
          Our team hid this because it breaks our rules. Only you can see it.
        </p>
      )}

      <Button
        variant="ghost"
        size="lg"
        className="mt-auto -mb-1 -ml-2.5 self-start text-muted-foreground"
        aria-label={
          review.isMine ? "Edit your review" : `Report ${name}'s review`
        }
        onClick={() =>
          review.isMine
            ? openUrlModal("write-review")
            : openReportReview(review.id)
        }
      >
        {review.isMine ? "Edit" : "Report"}
      </Button>
    </article>
  )
}
