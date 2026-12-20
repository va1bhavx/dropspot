"use client"

import InfiniteList from "@/components/shared/infinite-list"
import TabView from "@/components/shared/tab-view"
import {
  FEEDBACK_STATUSES,
  FEEDBACK_STATUS_LABELS,
  type FeedbackStatus,
} from "@/lib/feedback-rules"
import type { PublicFeedback } from "@/lib/server/feedback"
import { useState } from "react"
import FeedbackCard from "./feedback-card"

const EMPTY_COLUMNS: Record<FeedbackStatus, string> = {
  new: "Nothing new. Found a bug or have an idea? Send a report.",
  "in-progress": "The team isn't working on any reports right now.",
  deployed: "Nothing has been fixed or added from a report yet.",
  closed: "No reports have been closed.",
}

interface FeedbackBoardProps {
  reports: PublicFeedback[]
}

/** The four columns as tabs, because the panel is too narrow to show them side by side. */
export default function FeedbackBoard({ reports }: FeedbackBoardProps) {
  const [column, setColumn] = useState<FeedbackStatus>("new")

  const tabs = FEEDBACK_STATUSES.map((status) => {
    const inColumn = reports.filter((report) => report.status === status)
    return {
      value: status,
      label: FEEDBACK_STATUS_LABELS[status],
      content:
        inColumn.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            {EMPTY_COLUMNS[status]}
          </p>
        ) : (
          <InfiniteList items={inColumn}>
            {(shownReports) => (
              <ul className="flex flex-col gap-2">
                {shownReports.map((report) => (
                  <li key={report.id}>
                    <FeedbackCard report={report} />
                  </li>
                ))}
              </ul>
            )}
          </InfiniteList>
        ),
    }
  })

  return (
    <TabView
      label="Feedback columns"
      tabs={tabs}
      value={column}
      onValueChange={setColumn}
    />
  )
}
