import AdminPage from "@/components/admin/admin-page"
import SuggestionsTable from "@/components/admin/suggestions-table"
import EmptyState from "@/components/shared/empty-state"
import { canPublish } from "@/lib/admin-roles"
import { getAdminUser } from "@/lib/server/admin-access"
import { listSuggestions } from "@/lib/server/admin-suggestions"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Suggestions" }

export default async function AdminSuggestionsPage() {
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

  const suggestions = await listSuggestions()
  const waiting = suggestions.filter((item) => item.status === "waiting")

  return (
    <AdminPage
      parents={parents}
      title="Suggestions"
      description={`Places people found and suggested. ${waiting.length} waiting.`}
    >
      <SuggestionsTable suggestions={suggestions} />
    </AdminPage>
  )
}
