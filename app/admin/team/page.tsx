import AdminPage from "@/components/admin/admin-page"
import TablePagination from "@/components/admin/table-pagination"
import TeamInviteForm from "@/components/admin/team-invite-form"
import TeamTable from "@/components/admin/team-table"
import EmptyState from "@/components/shared/empty-state"
import { canManageTeam } from "@/lib/admin-roles"
import { getPageRange, readPageRequest } from "@/lib/pagination"
import { getAdminUser } from "@/lib/server/admin-access"
import { getSuperAdminEmails } from "@/lib/server/super-admins"
import { listTeamMembers } from "@/lib/server/team"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Team" }

export default async function AdminTeamPage({
  searchParams,
}: PageProps<"/admin/team">) {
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

  const superAdminEmails = getSuperAdminEmails()
  const members = await listTeamMembers()
  const total = superAdminEmails.length + members.length
  const request = readPageRequest(await searchParams)
  const { page, offset } = getPageRange(request, total)
  // Super admins fill the first rows, and members follow them
  const end = offset + request.pageSize
  const membersStart = Math.max(0, offset - superAdminEmails.length)
  const membersEnd = Math.max(0, end - superAdminEmails.length)

  return (
    <AdminPage
      parents={parents}
      title="Team"
      description="People get access when they log in with the email you invite."
    >
      <TeamInviteForm />
      <TeamTable
        superAdminEmails={superAdminEmails.slice(offset, end)}
        members={members.slice(membersStart, membersEnd)}
      />
      <TablePagination page={page} pageSize={request.pageSize} total={total} />
    </AdminPage>
  )
}
