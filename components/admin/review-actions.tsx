"use client"

import { decideReviewAction } from "@/app/admin/reviews/actions"
import { Button } from "@/components/ui/button"
import type { ReviewDecision } from "@/lib/server/admin-reviews"
import { useTransition } from "react"
import { toast } from "sonner"

const DONE_MESSAGES: Record<ReviewDecision, string> = {
  hide: "Hidden. Only its writer sees it now.",
  show: "It's back on the place.",
  keep: "Kept. Its reports are settled.",
}

interface ReviewActionsProps {
  reviewId: number
  isHidden: boolean
  isReported: boolean
}

/** Hides a review, shows it again, or keeps one that was reported. */
export default function ReviewActions({
  reviewId,
  isHidden,
  isReported,
}: ReviewActionsProps) {
  const [isSaving, startSaving] = useTransition()

  const decide = (decision: ReviewDecision) =>
    startSaving(async () => {
      const { message } = await decideReviewAction(reviewId, decision)
      if (message) toast.error(message)
      else toast.success(DONE_MESSAGES[decision])
    })

  return (
    <div className="flex justify-end gap-2">
      {isReported && !isHidden && (
        <Button
          variant="outline"
          size="lg"
          disabled={isSaving}
          onClick={() => decide("keep")}
        >
          Keep
        </Button>
      )}
      <Button
        variant={isHidden ? "outline" : "destructive"}
        size="lg"
        disabled={isSaving}
        onClick={() => decide(isHidden ? "show" : "hide")}
      >
        {isHidden ? "Show" : "Hide"}
      </Button>
    </div>
  )
}
