"use server"

import { TEAM_ROLES, type TeamRole } from "@/lib/admin-roles"
import { AdminError } from "@/lib/server/admin-access"
import { inviteTeamMember, removeTeamMember } from "@/lib/server/team"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import type { ActionResult } from "../places/actions"

const inviteSchema = z.object({
  email: z.email("Type a full email address."),
  role: z.enum(TEAM_ROLES.map((role) => role.value)),
})

async function run(change: () => Promise<void>): Promise<ActionResult> {
  try {
    await change()
  } catch (error) {
    if (error instanceof AdminError) return { message: error.message }
    console.error(error)
    return { message: "Something went wrong. Try again." }
  }
  revalidatePath("/admin/team")
  return {}
}

/** Also used to change a member's role. */
export async function inviteTeamMemberAction(
  email: string,
  role: TeamRole
): Promise<ActionResult> {
  const input = inviteSchema.safeParse({ email: email.trim(), role })
  if (!input.success) {
    return {
      message: "Check the email address.",
      fieldErrors: z.flattenError(input.error).fieldErrors,
    }
  }
  return run(() => inviteTeamMember(input.data.email, input.data.role))
}

export async function removeTeamMemberAction(email: string) {
  return run(() => removeTeamMember(String(email)))
}
