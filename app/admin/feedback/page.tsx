import AdminFeedbackBoard from "@/components/admin/admin-feedback-board"
import AdminPage from "@/components/admin/admin-page"
import EmptyState from "@/components/shared/empty-state"
import { canPublish } from "@/lib/admin-roles"
import { getAdminUser } from "@/lib/server/admin-access"
import { listAdminFeedback } from "@/lib/server/admin-feedback"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Feedback" }

export default async function AdminFeedbackPage() {
  const admin = await getAdminUser()
  if (!admin) return null

  const parents = [{ label: "Admin", href: "/admin" }]
  if (!canPublish(admin.role)) {
    return (
      <AdminPage parents={parents} title="Feedback">
        <EmptyState
          title="Only editors look after feedback"
          description="Ask an editor if you'd like to help with it."
        />
      </AdminPage>
    )
  }

  const reports = await listAdminFeedback()
  const newCount = reports.filter((report) => report.status === "new").length

  return (
    <AdminPage
      parents={parents}
      title="Feedback"
      description={`Bugs and ideas people sent. ${newCount} new. Open one to move it along; the person who sent it gets an email.`}
    >
      <AdminFeedbackBoard reports={reports} />
    </AdminPage>
  )
}
