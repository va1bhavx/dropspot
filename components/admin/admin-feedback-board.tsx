"use client"

import FeedbackTypeBadge from "@/components/feedback/feedback-type-badge"
import InfiniteList from "@/components/shared/infinite-list"
import { Badge } from "@/components/ui/badge"
import { FEEDBACK_STATUSES, FEEDBACK_STATUS_LABELS } from "@/lib/feedback-rules"
import { formatDate } from "@/lib/format-date"
import type { AdminFeedback } from "@/lib/server/admin-feedback"
import Link from "next/link"

interface AdminFeedbackBoardProps {
  reports: AdminFeedback[]
}

/** The four columns side by side, with who sent each report. */
export default function AdminFeedbackBoard({
  reports,
}: AdminFeedbackBoardProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {FEEDBACK_STATUSES.map((status) => {
        const inColumn = reports.filter((report) => report.status === status)
        return (
          <section
            key={status}
            aria-labelledby={`column-${status}`}
            className="flex flex-col gap-2 rounded-xl bg-muted/50 p-2"
          >
            <h2
              id={`column-${status}`}
              className="flex items-center justify-between px-1 text-sm font-medium"
            >
              {FEEDBACK_STATUS_LABELS[status]}
              <span className="text-xs text-muted-foreground">
                {inColumn.length}
              </span>
            </h2>
            {inColumn.length === 0 && (
              <p className="px-1 py-4 text-center text-xs text-muted-foreground">
                Nothing here.
              </p>
            )}
            <InfiniteList items={inColumn}>
              {(shownReports) => (
                <ul className="flex flex-col gap-2">
                  {shownReports.map((report) => (
                    <li key={report.id}>
                      <Link
                        href={`/admin/feedback/${report.id}`}
                        className="flex flex-col gap-1.5 rounded-lg border bg-card p-3 text-sm hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        <span className="flex flex-wrap items-center gap-1.5">
                          <FeedbackTypeBadge type={report.type} />
                          {report.isHidden && (
                            <Badge variant="secondary">Hidden</Badge>
                          )}
                        </span>
                        <span className="font-medium break-words">
                          {report.title}
                        </span>
                        <span className="truncate text-xs text-muted-foreground">
                          {report.senderName || report.senderEmail} ·{" "}
                          {formatDate(report.createdAt)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </InfiniteList>
          </section>
        )
      })}
    </div>
  )
}
