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
import type { PlaceChange } from "@/lib/server/place-changes"
import Link from "next/link"
import AdminTableFrame from "./admin-table-frame"
import RestoreChangeButton from "./restore-change-button"

interface HistoryTableProps {
  changes: PlaceChange[]
  /** Shows a Restore button on edits */
  canRestore: boolean
}

const ACTION_LABELS: Record<PlaceChange["action"], string> = {
  created: "Created",
  edited: "Edited",
  published: "Published",
  closed: "Closed",
  reopened: "Reopened as draft",
  restored: "Restored an earlier version",
}

const FIELD_LABELS: Record<string, string> = {
  name: "name",
  type: "type",
  emoji: "emoji",
  cityId: "city",
  areaId: "area",
  lat: "pin",
  lng: "pin",
  priceLevel: "price",
  vibes: "vibes",
  description: "description",
  mustTry: "must try",
  bestTime: "best time",
  tip: "good to know",
}

function describeChange(change: PlaceChange) {
  const label = ACTION_LABELS[change.action]
  if (change.action !== "edited" && change.action !== "restored") return label
  const fields = [
    ...new Set(
      change.changedFields.map((field) => FIELD_LABELS[field] ?? field)
    ),
  ]
  return fields.length > 0
    ? `${label}: ${fields.join(", ")}`
    : `${label}, nothing changed`
}

export default function HistoryTable({
  changes,
  canRestore,
}: HistoryTableProps) {
  if (changes.length === 0) {
    return (
      <EmptyState
        title="No changes yet"
        description="Every change to a place will be listed here, with who made it."
      />
    )
  }

  return (
    <AdminTableFrame>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>When</TableHead>
            <TableHead>Place</TableHead>
            <TableHead>What changed</TableHead>
            <TableHead>Who</TableHead>
            {canRestore && <TableHead className="sr-only">Restore</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {changes.map((change) => (
            <TableRow key={change.id}>
              <TableCell className="text-muted-foreground">
                {formatDate(change.createdAt)}
              </TableCell>
              <TableCell>
                <Link
                  href={`/admin/places/${change.placeId}`}
                  className="font-medium hover:underline"
                >
                  {change.placeName}
                </Link>
              </TableCell>
              <TableCell className="max-w-72 truncate">
                {describeChange(change)}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {change.userName || change.userEmail || "Deleted account"}
              </TableCell>
              {canRestore && (
                <TableCell className="text-right">
                  {change.action === "edited" &&
                    change.changedFields.length > 0 && (
                      <RestoreChangeButton
                        changeId={change.id}
                        placeName={change.placeName}
                      />
                    )}
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </AdminTableFrame>
  )
}
