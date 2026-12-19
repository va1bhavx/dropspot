import AdminPage from "@/components/admin/admin-page"
import HistoryTable from "@/components/admin/history-table"
import { canManageTeam, canPublish } from "@/lib/admin-roles"
import { getAdminUser } from "@/lib/server/admin-access"
import { listHistory } from "@/lib/server/history"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "History" }

export default async function AdminHistoryPage() {
  const admin = await getAdminUser()
  if (!admin) return null

  const entries = await listHistory({ limit: 200 })

  return (
    <AdminPage
      parents={[{ label: "Admin", href: "/admin" }]}
      title="History"
      description={
        canManageTeam(admin.role)
          ? "The latest 200 changes to places and the team. Editors can undo an edit."
          : "The latest 200 changes to places. Editors can undo an edit."
      }
    >
      <HistoryTable entries={entries} canRestore={canPublish(admin.role)} />
    </AdminPage>
  )
}
