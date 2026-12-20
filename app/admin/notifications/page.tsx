import AdminPage from "@/components/admin/admin-page"
import NotificationsTable from "@/components/admin/notifications-table"
import SendMessageForm from "@/components/admin/send-message-form"
import TablePagination from "@/components/admin/table-pagination"
import EmptyState from "@/components/shared/empty-state"
import { canManageTeam } from "@/lib/admin-roles"
import { readPageRequest } from "@/lib/pagination"
import { getAdminUser } from "@/lib/server/admin-access"
import {
  countMessageDevices,
  listNotifications,
} from "@/lib/server/admin-notifications"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Notifications" }

export default async function AdminNotificationsPage({
  searchParams,
}: PageProps<"/admin/notifications">) {
  const admin = await getAdminUser()
  if (!admin) return null

  const parents = [{ label: "Admin", href: "/admin" }]
  if (!canManageTeam(admin.role)) {
    return (
      <AdminPage parents={parents} title="Notifications">
        <EmptyState
          title="Only super admins send notifications"
          description="Ask a super admin if you have something to tell everyone."
        />
      </AdminPage>
    )
  }

  const request = readPageRequest(await searchParams)
  const [deviceCount, { rows, total, page }] = await Promise.all([
    countMessageDevices(),
    listNotifications(request),
  ])

  return (
    <AdminPage
      parents={parents}
      title="Notifications"
      description="Send a message to everyone who wants picks and news. New places are announced on their own, at most once a day."
    >
      <SendMessageForm deviceCount={deviceCount} />
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium">Sent to everyone</h2>
        <NotificationsTable notifications={rows} />
        <TablePagination
          page={page}
          pageSize={request.pageSize}
          total={total}
        />
      </section>
    </AdminPage>
  )
}
