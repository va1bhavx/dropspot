import EmptyState from "@/components/shared/empty-state"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatDateTime } from "@/lib/format-date"
import type { SentNotification } from "@/lib/server/admin-notifications"
import AdminTableFrame from "./admin-table-frame"

interface NotificationsTableProps {
  notifications: SentNotification[]
}

export default function NotificationsTable({
  notifications,
}: NotificationsTableProps) {
  if (notifications.length === 0) {
    return (
      <EmptyState
        title="Nothing sent yet"
        description="Messages you send and new places we announce are listed here."
      />
    )
  }

  return (
    <AdminTableFrame>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>When</TableHead>
            <TableHead>Notification</TableHead>
            <TableHead>Opens</TableHead>
            <TableHead>Sent by</TableHead>
            <TableHead>Delivered to</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {notifications.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="text-muted-foreground">
                {formatDateTime(item.createdAt)}
              </TableCell>
              <TableCell className="max-w-96 whitespace-normal">
                <span className="block font-medium">{item.title}</span>
                <span className="text-xs text-muted-foreground">
                  {item.body}
                </span>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {item.path}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {item.kind === "new-place"
                  ? "Automatic"
                  : (item.userName ?? "Deleted account")}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {item.sentCount} {item.sentCount === 1 ? "device" : "devices"}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </AdminTableFrame>
  )
}
