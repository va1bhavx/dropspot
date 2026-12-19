import type { TeamActionResult } from "@/app/admin/team/actions"
import { toast } from "sonner"

/** Says how a team change went, including whether the person was emailed. */
export function showTeamResult(result: TeamActionResult, done: string) {
  if (result.message) toast.error(result.message)
  else if (result.isEmailSent === false) {
    toast.warning(
      `${done} The email couldn't be sent, so let them know yourself.`
    )
  } else toast.success(`${done} We've emailed them.`)
}
