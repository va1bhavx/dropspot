import AdminPage from "@/components/admin/admin-page"
import SuggestionsTable from "@/components/admin/suggestions-table"
import TablePagination from "@/components/admin/table-pagination"
import EmptyState from "@/components/shared/empty-state"
import { canPublish } from "@/lib/admin-roles"
import { readPageRequest } from "@/lib/pagination"
import { getAdminUser } from "@/lib/server/admin-access"
import {
  countWaitingSuggestions,
  listSuggestions,
} from "@/lib/server/admin-suggestions"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Suggestions" }

export default async function AdminSuggestionsPage({
  searchParams,
}: PageProps<"/admin/suggestions">) {
  const admin = await getAdminUser()
  if (!admin) return null

  const parents = [{ label: "Admin", href: "/admin" }]
  if (!canPublish(admin.role)) {
    return (
      <AdminPage parents={parents} title="Suggestions">
        <EmptyState
          title="Only editors check suggestions"
          description="Ask an editor if you'd like to help with them."
        />
      </AdminPage>
    )
  }

  const request = readPageRequest(await searchParams)
  const [{ rows, total, page }, waitingCount] = await Promise.all([
    listSuggestions(request),
    countWaitingSuggestions(),
  ])

  return (
    <AdminPage
      parents={parents}
      title="Suggestions"
      description={`Places people found and suggested. ${waitingCount} waiting.`}
    >
      <SuggestionsTable suggestions={rows} />
      <TablePagination page={page} pageSize={request.pageSize} total={total} />
    </AdminPage>
  )
}
