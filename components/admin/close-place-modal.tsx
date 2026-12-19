"use client"

import ResponsiveModal from "@/components/shared/responsive-modal"
import { Button } from "@/components/ui/button"
import { usePlaceStatusChange } from "@/hooks/use-place-status-change"
import { useUrlModal } from "@/hooks/use-url-modal"

interface ClosePlaceModalProps {
  placeId: string
  placeName: string
}

/** Asks before a place is closed, because it disappears from Explore. */
export default function ClosePlaceModal({
  placeId,
  placeName,
}: ClosePlaceModalProps) {
  const { isOpen, close } = useUrlModal("close-place")
  const { isChanging, changeStatus } = usePlaceStatusChange(placeId)

  return (
    <ResponsiveModal
      open={isOpen}
      onClose={close}
      title="Closed for good?"
      description="It leaves Explore, but stays on people's own maps."
    >
      <div className="flex flex-col gap-4 text-sm">
        <p className="text-muted-foreground">
          Close {placeName} only if it has shut down or is no longer a gem. You
          can reopen it as a draft later.
        </p>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" className="h-9" onClick={close}>
            Keep it open
          </Button>
          <Button
            variant="destructive"
            className="h-9"
            disabled={isChanging}
            onClick={() => changeStatus("close", { onDone: close })}
          >
            {isChanging ? "Closing…" : "Close this place"}
          </Button>
        </div>
      </div>
    </ResponsiveModal>
  )
}
