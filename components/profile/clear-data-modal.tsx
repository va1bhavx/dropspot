"use client"

import ResponsiveModal from "@/components/shared/responsive-modal"
import { Button } from "@/components/ui/button"
import { useUrlModal } from "@/hooks/use-url-modal"
import { saveToAccount } from "@/lib/account-sync"
import { authClient } from "@/lib/auth-client"
import { clearLocalData } from "@/lib/local-data"
import { toast } from "sonner"

export default function ClearDataModal() {
  const { isOpen, close } = useUrlModal("clear-data")
  const { data: session } = authClient.useSession()
  const source = session ? "your account" : "this device"

  const handleClear = () => {
    clearLocalData()
    saveToAccount({ type: "clear" })
    close()
    toast(`Your data was removed from ${source}`)
  }

  return (
    <ResponsiveModal
      open={isOpen}
      onClose={close}
      title="Clear my data?"
      description={`This removes all your spots, lists, favourite vibes and home from ${source}. You can't undo it.`}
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
