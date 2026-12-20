import { canManageTeam } from "@/lib/admin-roles"
import { count, desc, eq } from "drizzle-orm"
import { requireAdmin } from "./admin-access"
import { db } from "./db"
import { authUsers } from "./db/neon-auth"
import { teamChanges } from "./db/schema"

/** The latest team changes, newest first, with who made them. */
export async function listTeamChanges({ limit }: { limit: number }) {
  await requireAdmin(canManageTeam)
  return db
    .select({
      id: teamChanges.id,
      memberEmail: teamChanges.memberEmail,
      action: teamChanges.action,
      role: teamChanges.role,
      previousRole: teamChanges.previousRole,
      isEmailSent: teamChanges.isEmailSent,
      createdAt: teamChanges.createdAt,
      userName: authUsers.name,
      userEmail: authUsers.email,
    })
    .from(teamChanges)
    .leftJoin(authUsers, eq(authUsers.id, teamChanges.userId))
    .orderBy(desc(teamChanges.id))
    .limit(limit)
}

export async function countTeamChanges() {
  await requireAdmin(canManageTeam)
  const [{ total }] = await db.select({ total: count() }).from(teamChanges)
  return total
}

export type TeamChange = Awaited<ReturnType<typeof listTeamChanges>>[number]
