import EmptyState from "@/components/shared/empty-state"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { withArticle } from "@/lib/admin-roles"
import { formatDateTime } from "@/lib/format-date"
import type { HistoryEntry } from "@/lib/server/history"
import type { PlaceChange } from "@/lib/server/place-changes"
import type { TeamChange } from "@/lib/server/team-changes"
import Link from "next/link"
import AdminTableFrame from "./admin-table-frame"
import RestoreChangeButton from "./restore-change-button"

interface HistoryTableProps {
  entries: HistoryEntry[]
  /** Shows an Undo button on edits */
  canRestore: boolean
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
  nearbyPlaces: "famous places nearby",
  howToFind: "how to find it",
  mapsLink: "Google Maps link",
}

function describePlaceChange(change: PlaceChange) {
  const fields = [
    ...new Set(
      change.changedFields.map((field) => FIELD_LABELS[field] ?? field)
    ),
  ].join(", ")

  switch (change.action) {
    case "created":
      return `Added as a draft, in ${change.areaName}`
    case "edited":
      return fields ? `Edited the ${fields}` : "Saved with no changes"
    case "restored":
      return `Undid an edit to the ${fields || "details"}`
    case "published":
      return "Published on the site"
    case "closed":
      return "Closed and removed from Explore"
    case "reopened":
      return "Reopened as a draft"
    case "checked":
      return "Checked that it's still right"
  }
}

function describeTeamChange(change: TeamChange) {
  const email = change.isEmailSent ? "Emailed" : "Email not sent"
  switch (change.action) {
    case "invited":
      return `Invited as ${withArticle(change.role)} · ${email}`
    case "role-changed":
      return `Changed from ${change.previousRole ?? "another role"} to ${change.role} · ${email}`
    case "removed":
      return `Removed from the team (was ${withArticle(change.role)}) · ${email}`
  }
}

/** Every change to places and the team, with who made it. */
export default function HistoryTable({
  entries,
  canRestore,
}: HistoryTableProps) {
  if (entries.length === 0) {
    return (
      <EmptyState
        title="No changes yet"
        description="Every change to a place or the team will be listed here, with who made it."
      />
    )
  }

  return (
    <AdminTableFrame>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>When</TableHead>
            <TableHead>Change</TableHead>
            <TableHead>Who</TableHead>
            {canRestore && <TableHead className="sr-only">Undo</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {entries.map((entry) => (
            <TableRow key={`${entry.kind}-${entry.id}`}>
              <TableCell className="text-muted-foreground">
                {formatDateTime(entry.createdAt)}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-sm"
                  >
                    {entry.kind === "place" ? entry.placeEmoji : "👤"}
                  </span>
                  <div className="flex min-w-0 flex-col">
                    {entry.kind === "place" ? (
                      <Link
                        href={`/admin/places/${entry.placeId}`}
                        className="font-medium hover:underline"
                      >
                        {entry.placeName}
                      </Link>
                    ) : (
                      <span className="font-medium">{entry.memberEmail}</span>
                    )}
                    <span className="text-xs text-muted-foreground">
                      {entry.kind === "place"
                        ? describePlaceChange(entry)
                        : describeTeamChange(entry)}
                    </span>
                  </div>
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {entry.userName || entry.userEmail || "Deleted account"}
              </TableCell>
              {canRestore && (
                <TableCell className="text-right">
                  {entry.kind === "place" &&
                    entry.action === "edited" &&
                    entry.changedFields.length > 0 && (
                      <RestoreChangeButton
                        changeId={entry.id}
                        placeName={entry.placeName}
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
