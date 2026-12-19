"use client"

import { restoreChangeAction } from "@/app/admin/history/actions"
import { Button } from "@/components/ui/button"
import { Undo02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useTransition } from "react"
import { toast } from "sonner"

interface RestoreChangeButtonProps {
  changeId: number
  placeName: string
}

/** Puts the place back to how it was before this edit. That's recorded too. */
export default function RestoreChangeButton({
  changeId,
  placeName,
}: RestoreChangeButtonProps) {
  const [isRestoring, startRestoring] = useTransition()

  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={isRestoring}
      aria-label={`Undo this edit to ${placeName}`}
      onClick={() =>
        startRestoring(async () => {
          const result = await restoreChangeAction(changeId)
          if (result.message) toast.error(result.message)
          else
            toast.success(
              `${placeName} is back to how it was before this edit.`
            )
        })
      }
    >
      <HugeiconsIcon icon={Undo02Icon} aria-hidden="true" />
      {isRestoring ? "Undoing…" : "Undo"}
    </Button>
  )
}
