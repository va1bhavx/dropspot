import { changePlaceStatusAction } from "@/app/admin/places/actions"
import type { StatusChange } from "@/lib/server/admin-places"
import { useTransition } from "react"
import { toast } from "sonner"

const DONE_MESSAGES: Record<StatusChange, string> = {
  publish: "Published. It's on the site now.",
  close: "Closed. It's gone from Explore.",
  reopen: "Reopened as a draft.",
  check: "Marked as checked today.",
}

/** Publishes, checks, closes or reopens a place in the admin, and says how it went. */
export function usePlaceStatusChange(placeId: string) {
  const [isChanging, startChanging] = useTransition()

  const changeStatus = (
    change: StatusChange,
    {
      formData = new FormData(),
      onDone,
    }: { formData?: FormData; onDone?: () => void } = {}
  ) =>
    startChanging(async () => {
      const result = await changePlaceStatusAction(placeId, change, formData)
      if (result.message) {
        toast.error(result.message)
        return
      }
      toast.success(DONE_MESSAGES[change])
      onDone?.()
    })

  return { isChanging, changeStatus }
}
