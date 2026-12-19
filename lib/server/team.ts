import { canManageTeam, type TeamRole } from "@/lib/admin-roles"
import { asc, eq } from "drizzle-orm"
import { AdminError, isSuperAdminEmail, requireAdmin } from "./admin-access"
import { db } from "./db"
import { teamMembers } from "./db/schema"

export async function listTeamMembers() {
  await requireAdmin(canManageTeam)
  return db
    .select({
      email: teamMembers.email,
      role: teamMembers.role,
      createdAt: teamMembers.createdAt,
    })
    .from(teamMembers)
    .orderBy(asc(teamMembers.createdAt))
}

/** Gives someone access. If they're already on the team, changes their role. */
export async function inviteTeamMember(email: string, role: TeamRole) {
  const admin = await requireAdmin(canManageTeam)
  const normalized = email.trim().toLowerCase()
  if (isSuperAdminEmail(normalized)) {
    throw new AdminError("That person is already a super admin.")
  }

  await db
    .insert(teamMembers)
    .values({ email: normalized, role, invitedBy: admin.id })
    .onConflictDoUpdate({ target: teamMembers.email, set: { role } })
}

export async function removeTeamMember(email: string) {
  await requireAdmin(canManageTeam)
  await db.delete(teamMembers).where(eq(teamMembers.email, email))
}
