import AdminPage from "@/components/admin/admin-page"
import ReviewsTable from "@/components/admin/reviews-table"
import TablePagination from "@/components/admin/table-pagination"
import EmptyState from "@/components/shared/empty-state"
import { canPublish } from "@/lib/admin-roles"
import { readPageRequest } from "@/lib/pagination"
import { getAdminUser } from "@/lib/server/admin-access"
import {
  countReportedReviews,
  listAdminReviews,
} from "@/lib/server/admin-reviews"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Reviews" }

export default async function AdminReviewsPage({
  searchParams,
}: PageProps<"/admin/reviews">) {
  const admin = await getAdminUser()
  if (!admin) return null

  const parents = [{ label: "Admin", href: "/admin" }]
  if (!canPublish(admin.role)) {
    return (
      <AdminPage parents={parents} title="Reviews">
        <EmptyState
          title="Only editors look after reviews"
          description="Ask an editor if you'd like to help with them."
        />
      </AdminPage>
    )
  }

  const request = readPageRequest(await searchParams)
  const [{ rows, total, page }, reportedCount] = await Promise.all([
    listAdminReviews(request),
    countReportedReviews(),
  ])

  return (
    <AdminPage
      parents={parents}
      title="Reviews"
      description={`${reportedCount} reported. Hide spam, abuse and personal details. Never hide a review for being negative.`}
    >
      <ReviewsTable reviews={rows} />
      <TablePagination page={page} pageSize={request.pageSize} total={total} />
    </AdminPage>
  )
}
