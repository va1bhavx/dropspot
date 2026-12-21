"use client"

import { Button } from "@/components/ui/button"
import { getReviewsUrl } from "@/hooks/use-place-reviews"
import { useState, useTransition } from "react"
import { toast } from "sonner"

interface DeleteReviewButtonProps {
  placeId: string
  onDeleted: () => void
}

/** Deletes someone's own review. Asks once more, because it can't be undone. */
export default function DeleteReviewButton({
  placeId,
  onDeleted,
}: DeleteReviewButtonProps) {
  const [isSure, setIsSure] = useState(false)
  const [isDeleting, startDeleting] = useTransition()

  const handleClick = () => {
    if (!isSure) {
      setIsSure(true)
      return
    }
    startDeleting(async () => {
      const reply = await fetch(getReviewsUrl(placeId), {
        method: "DELETE",
      }).catch(() => null)
      if (!reply?.ok) {
        toast.error("Couldn't delete it. Check your connection and try again.")
        return
      }
      toast.success("Review deleted")
      onDeleted()
    })
  }

  return (
    <Button
      type="button"
      variant={isSure ? "destructive" : "ghost"}
      className="h-10 text-sm"
      disabled={isDeleting}
      onClick={handleClick}
    >
      {isDeleting
        ? "Deleting…"
        : isSure
          ? "Yes, delete it for good"
          : "Delete my review"}
    </Button>
  )
}
