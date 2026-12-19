import AdminPage from "@/components/admin/admin-page"
import HistoryTable from "@/components/admin/history-table"
import { canPublish } from "@/lib/admin-roles"
import { getAdminUser } from "@/lib/server/admin-access"
import { listPlaceChanges } from "@/lib/server/place-changes"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "History" }

export default async function AdminHistoryPage() {
  const admin = await getAdminUser()
  if (!admin) return null

  const changes = await listPlaceChanges({ limit: 200 })

  return (
    <AdminPage
      parents={[{ label: "Admin", href: "/admin" }]}
      title="History"
      description="The latest 200 changes. Editors can undo an edit."
    >
      <HistoryTable changes={changes} canRestore={canPublish(admin.role)} />
    </AdminPage>
  )
}
