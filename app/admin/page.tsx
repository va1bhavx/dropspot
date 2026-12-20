import AdminPage from "@/components/admin/admin-page"
import DashboardCounts from "@/components/admin/dashboard-counts"
import HistoryTable from "@/components/admin/history-table"
import { buttonVariants } from "@/components/ui/button"
import { getAdminUser } from "@/lib/server/admin-access"
import { getDashboardCounts } from "@/lib/server/admin-places"
import { listHistory } from "@/lib/server/history"
import Link from "next/link"

export default async function AdminHomePage() {
  // The layout shows a message to anyone without access
  const admin = await getAdminUser()
  if (!admin) return null

  const [counts, { rows: latestChanges }] = await Promise.all([
    getDashboardCounts(),
    listHistory({ page: 1, pageSize: 5 }),
  ])

  return (
    <AdminPage
      title="Home"
      description={`Hi ${admin.name.split(" ")[0] || "there"}. Here's what needs attention.`}
      actions={
        <Link
          href="/admin/places/new"
          className={buttonVariants({ className: "h-9" })}
        >
          Add a place
        </Link>
      }
    >
      <DashboardCounts counts={counts} />
      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium">Latest changes</h2>
          <Link
            href="/admin/history"
            className="text-xs text-muted-foreground hover:underline"
          >
            See all
          </Link>
        </div>
        <HistoryTable entries={latestChanges} canRestore={false} />
      </section>
    </AdminPage>
  )
}
