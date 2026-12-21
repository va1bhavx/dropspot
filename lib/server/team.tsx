import TeamInviteEmail, {
  getTeamInviteSubject,
} from "@/components/emails/team-invite-email"
import TeamRemovedEmail, {
  getTeamRemovedSubject,
} from "@/components/emails/team-removed-email"
import TeamRoleChangedEmail, {
  getTeamRoleChangedSubject,
} from "@/components/emails/team-role-changed-email"
import { canManageTeam, withArticle, type TeamRole } from "@/lib/admin-roles"
import { ADMIN_URL } from "@/lib/emails"
import { asc, eq } from "drizzle-orm"
import { AdminError, requireAdmin } from "./admin-access"
import { isSuperAdminEmail } from "./super-admins"
import { db } from "./db"
import { teamChanges, teamMembers } from "./db/schema"
import { sendEmail } from "./email"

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

async function findMember(email: string) {
  const [member] = await db
    .select({ role: teamMembers.role })
    .from(teamMembers)
    .where(eq(teamMembers.email, email))
  return member
}

/** Gives someone access and emails them. Returns whether the email was sent. */
export async function inviteTeamMember(email: string, role: TeamRole) {
  const admin = await requireAdmin(canManageTeam)
  const memberEmail = email.trim().toLowerCase()
  if (isSuperAdminEmail(memberEmail)) {
    throw new AdminError("That person is already a super admin.")
  }
  const member = await findMember(memberEmail)
  if (member) {
    throw new AdminError(
      `${memberEmail} is already on the team as ${withArticle(member.role)}. Change their role in the list.`
    )
  }

  await db
    .insert(teamMembers)
    .values({ email: memberEmail, role, invitedBy: admin.id })

  const invite = {
    inviterName: admin.name || admin.email,
    email: memberEmail,
    role,
    adminUrl: ADMIN_URL,
  }
  const isEmailSent = await sendEmail({
    to: memberEmail,
    subject: getTeamInviteSubject(invite),
    email: <TeamInviteEmail {...invite} />,
  })

  await db.insert(teamChanges).values({
    userId: admin.id,
    memberEmail,
    action: "invited",
    role,
    isEmailSent,
  })
  return isEmailSent
}

/** Changes a member's role and emails them. Returns whether the email was sent. */
export async function changeTeamRole(email: string, role: TeamRole) {
  const admin = await requireAdmin(canManageTeam)
  const member = await findMember(email)
  if (!member) throw new AdminError("They're no longer on the team.")
  if (member.role === role) return true

  await db.update(teamMembers).set({ role }).where(eq(teamMembers.email, email))

  const change = { email, role, adminUrl: ADMIN_URL }
  const isEmailSent = await sendEmail({
    to: email,
    subject: getTeamRoleChangedSubject(change),
    email: <TeamRoleChangedEmail {...change} />,
  })

  await db.insert(teamChanges).values({
    userId: admin.id,
    memberEmail: email,
    action: "role-changed",
    role,
    previousRole: member.role,
    isEmailSent,
  })
  return isEmailSent
}

/** Takes away someone's access and emails them. Returns whether the email was sent. */
export async function removeTeamMember(email: string) {
  const admin = await requireAdmin(canManageTeam)
  const member = await findMember(email)
  if (!member) throw new AdminError("They're no longer on the team.")

  await db.delete(teamMembers).where(eq(teamMembers.email, email))

  const isEmailSent = await sendEmail({
    to: email,
    subject: getTeamRemovedSubject(),
    email: <TeamRemovedEmail email={email} />,
  })

  await db.insert(teamChanges).values({
    userId: admin.id,
    memberEmail: email,
    action: "removed",
    role: member.role,
    isEmailSent,
  })
  return isEmailSent
}
