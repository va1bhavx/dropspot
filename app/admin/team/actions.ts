"use server"

import { TEAM_ROLES, type TeamRole } from "@/lib/admin-roles"
import { AdminError } from "@/lib/server/admin-access"
import {
  changeTeamRole,
  inviteTeamMember,
  removeTeamMember,
} from "@/lib/server/team"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import type { ActionResult } from "../places/actions"

export interface TeamActionResult extends ActionResult {
  /** False when the change was saved but its email couldn't be sent */
  isEmailSent?: boolean
}

const roleSchema = z.enum(TEAM_ROLES.map((role) => role.value))

const inviteSchema = z.object({
  email: z.email("Type a full email address."),
  role: roleSchema,
})

async function run(change: () => Promise<boolean>): Promise<TeamActionResult> {
  let isEmailSent: boolean
  try {
    isEmailSent = await change()
  } catch (error) {
    if (error instanceof AdminError) return { message: error.message }
    console.error(error)
    return { message: "Something went wrong. Try again." }
  }
  revalidatePath("/admin", "layout")
  return { isEmailSent }
}

export async function inviteTeamMemberAction(
  email: string,
  role: TeamRole
): Promise<TeamActionResult> {
  const input = inviteSchema.safeParse({ email: email.trim(), role })
  if (!input.success) {
    return {
      message: "Check the email address.",
      fieldErrors: z.flattenError(input.error).fieldErrors,
    }
  }
  return run(() => inviteTeamMember(input.data.email, input.data.role))
}

export async function changeTeamRoleAction(email: string, role: TeamRole) {
  const input = roleSchema.safeParse(role)
  if (!input.success) return { message: "Pick a role." }
  return run(() => changeTeamRole(String(email), input.data))
}

export async function removeTeamMemberAction(email: string) {
  return run(() => removeTeamMember(String(email)))
}
