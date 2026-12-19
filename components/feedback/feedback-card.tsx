"use client"

import { Button } from "@/components/ui/button"
import { formatDate } from "@/lib/format-date"
import type { PublicFeedback } from "@/lib/server/feedback"
import { cn } from "@/lib/utils"
import { useState } from "react"
import FeedbackTypeBadge from "./feedback-type-badge"

interface FeedbackCardProps {
  report: PublicFeedback
}

// Shorter descriptions show in full, so they need no "Show more"
const SHORT_DESCRIPTION = 140

export default function FeedbackCard({ report }: FeedbackCardProps) {
  const [isOpen, setIsOpen] = useState(false)
  const hasMore =
    report.description.length > SHORT_DESCRIPTION || Boolean(report.extra)

  return (
    <article className="flex flex-col gap-2 rounded-xl border bg-card p-3 text-sm">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <FeedbackTypeBadge type={report.type} />
        {/* Names stay private: the board is shared */}
        <span className="truncate">
          {report.isMine ? "You" : "A DropSpot user"} ·{" "}
          {formatDate(report.createdAt)}
        </span>
      </div>
      <h3 className="font-medium break-words">{report.title}</h3>
      <p
        className={cn(
          "break-words whitespace-pre-line text-muted-foreground",
          !isOpen && "line-clamp-3"
        )}
      >
        {report.description}
      </p>
      {isOpen && report.extra && (
        <p className="break-words whitespace-pre-line text-muted-foreground">
          <span className="font-medium text-foreground">Anything else: </span>
          {report.extra}
        </p>
      )}
      {hasMore && (
        <Button
          variant="link"
          className="h-auto self-start p-0 text-xs"
          aria-expanded={isOpen}
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? "Show less" : "Show more"}
        </Button>
      )}
      {report.latestNote && (
        <p className="rounded-lg bg-muted p-2 text-xs break-words">
          <span className="font-medium">From the team: </span>
          {report.latestNote}
        </p>
      )}
    </article>
  )
}
