"use client"

import ResponsiveModal from "@/components/shared/responsive-modal"
import { Button } from "@/components/ui/button"
import { useUrlModal } from "@/hooks/use-url-modal"
import { favouriteVibesStore } from "@/lib/favourite-vibes"
import { clearSavedSpots } from "@/lib/saved-spots"
import { toast } from "sonner"

export default function ClearDataModal() {
  const { isOpen, close } = useUrlModal("clear-data")

  const handleClear = () => {
    clearSavedSpots()
    favouriteVibesStore.set(favouriteVibesStore.emptyValue)
    close()
    toast("Your data was removed from this device")
  }

  return (
    <ResponsiveModal
      open={isOpen}
      onClose={close}
      title="Clear my data?"
      description="This removes all your spots, lists and favourite vibes from this device. You can't undo it."
    >
      <div className="flex gap-2">
        <Button
          variant="outline"
          className="h-10 flex-1 text-sm"
          onClick={close}
        >
          Keep my data
        </Button>
        <Button
          variant="destructive"
          className="h-10 flex-1 text-sm"
          onClick={handleClear}
        >
          Clear my data
        </Button>
      </div>
    </ResponsiveModal>
  )
}
