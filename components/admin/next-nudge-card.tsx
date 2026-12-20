"use client"

import { setNudgesPausedAction } from "@/app/admin/notifications/actions"
import { Button } from "@/components/ui/button"
import { formatDate } from "@/lib/format-date"
import type { NextNudge } from "@/lib/server/nudges"
import { useTransition } from "react"
import { toast } from "sonner"

interface NextNudgeCardProps {
  nudge: NextNudge
}

/** The next food idea, with a button to stop them on a sensitive day. */
export default function NextNudgeCard({ nudge }: NextNudgeCardProps) {
  const [isSaving, startSaving] = useTransition()
  const { isPaused } = nudge

  const toggle = () =>
    startSaving(async () => {
      const { message } = await setNudgesPausedAction(!isPaused)
      if (message) toast.error(message)
      else
        toast.success(
          isPaused ? "Food ideas are on." : "Food ideas are paused."
        )
    })

  return (
    <section
      aria-labelledby="next-nudge"
      className="flex max-w-xl flex-col gap-3 rounded-lg border p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="next-nudge" className="text-sm font-medium">
            {isPaused ? "Food ideas are paused" : "Next food idea"}
          </h2>
          <p className="text-xs text-muted-foreground">
            {isPaused
              ? "Nothing goes out until you resume them."
              : `${formatDate(nudge.date)}, ${nudge.hours}. Skipped if anything else was sent to everyone that day.`}
          </p>
        </div>
        <Button
          variant={isPaused ? "default" : "outline"}
          className="h-9"
          disabled={isSaving}
          onClick={toggle}
        >
          {isPaused ? "Resume" : "Pause"}
        </Button>
      </div>
      {!isPaused && (
        <div className="rounded-md bg-muted p-3 text-sm">
          <p className="font-medium">{nudge.title}</p>
          <p className="text-muted-foreground">{nudge.body}</p>
        </div>
      )}
    </section>
  )
}
