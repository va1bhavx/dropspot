import AdminPage from "@/components/admin/admin-page"
import TeamInviteForm from "@/components/admin/team-invite-form"
import TeamTable from "@/components/admin/team-table"
import EmptyState from "@/components/shared/empty-state"
import { canManageTeam } from "@/lib/admin-roles"
import { getAdminUser, getSuperAdminEmails } from "@/lib/server/admin-access"
import { listTeamMembers } from "@/lib/server/team"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Team" }

export default async function AdminTeamPage() {
  const admin = await getAdminUser()
  if (!admin) return null

  const parents = [{ label: "Admin", href: "/admin" }]
  if (!canManageTeam(admin.role)) {
    return (
      <AdminPage parents={parents} title="Team">
        <EmptyState
          title="Only super admins can manage the team"
          description="Ask a super admin if someone needs access."
        />
      </AdminPage>
    )
  }

  return (
    <AdminPage
      parents={parents}
      title="Team"
      description="People get access when they log in with the email you invite."
    >
      <TeamInviteForm />
      <TeamTable
        superAdminEmails={getSuperAdminEmails()}
        members={await listTeamMembers()}
      />
    </AdminPage>
  )
}
