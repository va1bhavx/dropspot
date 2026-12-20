import AdminPage from "@/components/admin/admin-page"
import PlacesFilters from "@/components/admin/places-filters"
import PlacesTable from "@/components/admin/places-table"
import TablePagination from "@/components/admin/table-pagination"
import { buttonVariants } from "@/components/ui/button"
import { readPageRequest } from "@/lib/pagination"
import { getAdminUser } from "@/lib/server/admin-access"
import {
  listAdminPlaces,
  type AdminPlaceFilters,
} from "@/lib/server/admin-places"
import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = { title: "Places" }

const STATUSES = ["draft", "published", "closed"] as const
const CHECKS = ["never", "old"] as const

export default async function AdminPlacesPage({
  searchParams,
}: PageProps<"/admin/places">) {
  const admin = await getAdminUser()
  if (!admin) return null

  const params = await searchParams
  const { q, status, check } = params
  const filters: AdminPlaceFilters = {
    search: typeof q === "string" ? q.slice(0, 80) : "",
    status: STATUSES.find((item) => item === status) ?? "all",
    check: CHECKS.find((item) => item === check) ?? "all",
  }
  const request = readPageRequest(params)
  const { rows, total, page } = await listAdminPlaces(filters, request)

  return (
    <AdminPage
      parents={[{ label: "Admin", href: "/admin" }]}
      title="Places"
      description={`${total} ${total === 1 ? "place" : "places"}`}
      actions={
        <Link
          href="/admin/places/new"
          className={buttonVariants({ className: "h-9" })}
        >
          Add a place
        </Link>
      }
    >
      <PlacesFilters filters={filters} />
      <PlacesTable places={rows} />
      <TablePagination page={page} pageSize={request.pageSize} total={total} />
    </AdminPage>
  )
}
