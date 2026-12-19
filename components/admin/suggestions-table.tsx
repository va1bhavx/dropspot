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
import type { AdminSuggestion } from "@/lib/server/admin-suggestions"
import Link from "next/link"
import AdminTableFrame from "./admin-table-frame"
import SuggestionStatusBadge from "./suggestion-status-badge"

interface SuggestionsTableProps {
  suggestions: AdminSuggestion[]
}

export default function SuggestionsTable({
  suggestions,
}: SuggestionsTableProps) {
  if (suggestions.length === 0) {
    return (
      <EmptyState
        title="No suggestions yet"
        description="When someone suggests one of their own spots, it shows up here."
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
            <TableHead>Suggested</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {suggestions.map((suggestion) => (
            // The link covers the whole row, so any part of it opens it
            <TableRow key={suggestion.id} className="relative">
              <TableCell>
                <Link
                  href={`/admin/suggestions/${suggestion.id}`}
                  className="font-medium after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-md focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
                >
                  {suggestion.name}
                </Link>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {suggestion.area ?? "Unknown"}
              </TableCell>
              <TableCell>
                <SuggestionStatusBadge status={suggestion.status} />
              </TableCell>
              <TableCell className="text-muted-foreground">
                {formatDate(suggestion.createdAt)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </AdminTableFrame>
  )
}
