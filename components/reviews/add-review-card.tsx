import { Button } from "@/components/ui/button"
import { openUrlModal } from "@/hooks/use-url-modal"

interface AddReviewCardProps {
  /** Nobody has reviewed the place yet */
  isFirst: boolean
}

/** Invites someone to review the place. */
export default function AddReviewCard({ isFirst }: AddReviewCardProps) {
  return (
    <div className="flex h-full flex-col gap-3 rounded-xl border border-dashed p-3 text-sm">
      <div>
        <h3 className="font-medium">Been here?</h3>
        <p className="text-muted-foreground">
          {isFirst
            ? "Be the first to tell people if it's worth it."
            : "Tell people if it's worth it."}
        </p>
      </div>
      <Button
        className="mt-auto h-10 text-sm"
        onClick={() => openUrlModal("write-review")}
      >
        Review it
      </Button>
    </div>
  )
}
