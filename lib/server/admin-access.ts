import type { AdminRole } from "@/lib/admin-roles"
import { eq } from "drizzle-orm"
import { connection } from "next/server"
import { cache } from "react"
import { auth } from "./auth"
import { db } from "./db"
import { teamMembers } from "./db/schema"

/** An error whose message is safe and useful to show in the admin area. */
export class AdminError extends Error {}

export interface AdminUser {
  id: string
  name: string
  email: string
  role: AdminRole
}

export function getSuperAdminEmails() {
  return (process.env.SUPER_ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean)
}

export function isSuperAdminEmail(email: string) {
  return getSuperAdminEmails().includes(email.toLowerCase())
}

/** The logged-in person's admin role, or null if they may not use the admin. */
export const getAdminUser = cache(async (): Promise<AdminUser | null> => {
  // Depends on who is logged in, so pages using it are made on every request
  await connection()
  const { data: session } = await auth.getSession()
  const user = session?.user
  // Access is given by email, so the email must be proven
  if (!user?.emailVerified) return null

  const email = user.email.toLowerCase()
  const person = { id: user.id, name: user.name, email }
  if (isSuperAdminEmail(email)) return { ...person, role: "super-admin" }

  const [member] = await db
    .select({ role: teamMembers.role })
    .from(teamMembers)
    .where(eq(teamMembers.email, email))
  return member ? { ...person, role: member.role } : null
})

/**
 * Call at the start of every admin read or change. It throws when the person
 * isn't allowed, so nothing after it runs.
 */
export async function requireAdmin(
  isAllowed: (role: AdminRole) => boolean = () => true
) {
  const admin = await getAdminUser()
  if (!admin || !isAllowed(admin.role)) {
    throw new AdminError("You don't have access to do that.")
  }
  return admin
}
