"use client"

import EmptyState from "@/components/shared/empty-state"
import { Button, buttonVariants } from "@/components/ui/button"
import { openUrlModal } from "@/hooks/use-url-modal"
import { authClient } from "@/lib/auth-client"
import { getLoginPath } from "@/lib/login-path"
import type { PublicFeedback } from "@/lib/server/feedback"
import { PlusSignIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import { Suspense, useCallback, useEffect, useState } from "react"
import FeedbackBoard from "./feedback-board"
import FeedbackSkeleton from "./feedback-skeleton"
import NewFeedbackModal from "./new-feedback-modal"

type Loaded = PublicFeedback[] | "loading" | "failed"

export default function FeedbackContent() {
  const { data: session, isPending } = authClient.useSession()
  const isLoggedIn = Boolean(session)
  const [reports, setReports] = useState<Loaded>("loading")

  const loadReports = useCallback(() => {
    fetch("/api/feedback", { cache: "no-store" })
      .then((reply) => (reply.ok ? reply.json() : "failed"))
      .then(setReports)
      .catch(() => setReports("failed"))
  }, [])

  useEffect(() => {
    if (isLoggedIn) loadReports()
  }, [isLoggedIn, loadReports])

  if (isPending) return <FeedbackSkeleton />

  if (!isLoggedIn) {
    return (
      <EmptyState
        title="Log in to see and send feedback"
        description="Report a bug or share an idea, and follow what the team does with it."
      >
        <Link
          href={getLoginPath("/feedback")}
          className={buttonVariants({ className: "h-10 text-sm" })}
        >
          Log in or sign up
        </Link>
      </EmptyState>
    )
  }

  if (reports === "loading") return <FeedbackSkeleton />

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-base font-medium">Feedback</h1>
          <p className="text-xs text-muted-foreground">
            Bugs and ideas from everyone, and where the team is with them.
          </p>
        </div>
        <Button
          className="h-9 shrink-0 text-sm"
          onClick={() => openUrlModal("new-feedback")}
        >
          <HugeiconsIcon icon={PlusSignIcon} aria-hidden="true" />
          New report
        </Button>
      </div>

      {reports === "failed" ? (
        <EmptyState
          title="Couldn't load the board"
          description="Check your connection, then try again."
        >
          <Button
            variant="outline"
            className="h-10 text-sm"
            onClick={loadReports}
          >
            Try again
          </Button>
        </EmptyState>
      ) : (
        <FeedbackBoard reports={reports} />
      )}

      {/* Only this page opens it, and it needs to refresh the board */}
      <Suspense>
        <NewFeedbackModal onSent={loadReports} />
      </Suspense>
    </div>
  )
}
