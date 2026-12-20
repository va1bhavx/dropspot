import AdminPage from "@/components/admin/admin-page"
import HistoryTable from "@/components/admin/history-table"
import TablePagination from "@/components/admin/table-pagination"
import { canManageTeam, canPublish } from "@/lib/admin-roles"
import { readPageRequest } from "@/lib/pagination"
import { getAdminUser } from "@/lib/server/admin-access"
import { listHistory } from "@/lib/server/history"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "History" }

export default async function AdminHistoryPage({
  searchParams,
}: PageProps<"/admin/history">) {
  const admin = await getAdminUser()
  if (!admin) return null

  const request = readPageRequest(await searchParams)
  const { rows, total, page } = await listHistory(request)

  return (
    <AdminPage
      parents={[{ label: "Admin", href: "/admin" }]}
      title="History"
      description={
        canManageTeam(admin.role)
          ? "Every change to places and the team. Editors can undo an edit."
          : "Every change to places. Editors can undo an edit."
      }
    >
      <HistoryTable entries={rows} canRestore={canPublish(admin.role)} />
      <TablePagination page={page} pageSize={request.pageSize} total={total} />
    </AdminPage>
  )
}
