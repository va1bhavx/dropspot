import EmptyState from "@/components/shared/empty-state"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatDate } from "@/lib/format-date"
import type { listAdminPlaces } from "@/lib/server/admin-places"
import Link from "next/link"
import AdminTableFrame from "./admin-table-frame"
import PlaceStatusBadge from "./place-status-badge"

interface PlacesTableProps {
  places: Awaited<ReturnType<typeof listAdminPlaces>>["rows"]
}

export default function PlacesTable({ places }: PlacesTableProps) {
  if (places.length === 0) {
    return (
      <EmptyState
        title="No places found"
        description="Try other filters, or add a new place."
      />
    )
  }

  return (
    <AdminTableFrame>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Place</TableHead>
            <TableHead>Area</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Last checked</TableHead>
            <TableHead>Updated</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {places.map((place) => (
            // The link covers the whole row, so any part of it opens the place
            <TableRow key={place.id} className="relative">
              <TableCell>
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-base"
                  >
                    {place.emoji}
                  </span>
                  <div className="flex flex-col">
                    <Link
                      href={`/admin/places/${place.id}`}
                      className="font-medium after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-md focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
                    >
                      {place.name}
                    </Link>
                    <span className="text-xs text-muted-foreground">
                      {place.type}
                    </span>
                  </div>
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {place.area}
              </TableCell>
              <TableCell>
                <PlaceStatusBadge status={place.status} />
              </TableCell>
              <TableCell className="text-muted-foreground">
                {place.lastCheckedAt
                  ? formatDate(place.lastCheckedAt)
                  : "Never"}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatDate(place.updatedAt)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </AdminTableFrame>
  )
}
