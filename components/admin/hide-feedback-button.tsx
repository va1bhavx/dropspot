"use client"

import { setFeedbackHiddenAction } from "@/app/admin/feedback/actions"
import { Button } from "@/components/ui/button"
import { useTransition } from "react"
import { toast } from "sonner"

interface HideFeedbackButtonProps {
  feedbackId: number
  isHidden: boolean
}

/** Takes a report off the public board, for spam or personal details, or puts it back. */
export default function HideFeedbackButton({
  feedbackId,
  isHidden,
}: HideFeedbackButtonProps) {
  const [isSaving, startSaving] = useTransition()

  const handleClick = () =>
    startSaving(async () => {
      const result = await setFeedbackHiddenAction(feedbackId, !isHidden)
      if (result.message) {
        toast.error(result.message)
        return
      }
      toast.success(
        isHidden ? "It's back on the board" : "Hidden from the board"
      )
    })

  return (
    <Button
      variant="outline"
      className="h-9"
      disabled={isSaving}
      onClick={handleClick}
    >
      {isHidden ? "Show on the board" : "Hide from the board"}
    </Button>
  )
}
