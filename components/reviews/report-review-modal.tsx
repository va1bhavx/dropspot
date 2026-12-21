"use client"

import FormSelect from "@/components/shared/form-select"
import ResponsiveModal from "@/components/shared/responsive-modal"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { useReportReview } from "@/hooks/use-report-review"
import { authClient } from "@/lib/auth-client"
import { REPORT_REASON_LABELS, REPORT_REASONS } from "@/lib/review-rules"
import { usePathname, useSearchParams } from "next/navigation"
import { useState, useTransition } from "react"
import { toast } from "sonner"
import LogInToReview from "./log-in-to-review"

const REASON_OPTIONS = REPORT_REASONS.map((reason) => ({
  value: reason,
  label: REPORT_REASON_LABELS[reason],
}))

export default function ReportReviewModal() {
  const { isOpen, close, reviewId } = useReportReview()
  const { data: session } = authClient.useSession()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [reason, setReason] = useState<string>(REPORT_REASONS[0])
  const [isSending, startSending] = useTransition()

  const send = (event: React.FormEvent) => {
    event.preventDefault()
    startSending(async () => {
      const reply = await fetch(`/api/reviews/${reviewId}/report`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason }),
      }).catch(() => null)
      if (!reply?.ok) {
        const { error } = (await reply?.json().catch(() => ({}))) ?? {}
        toast.error(
          error ?? "Couldn't send it. Check your connection and try again."
        )
        return
      }
      close()
      toast.success("Reported. Our team will take a look.")
    })
  }

  return (
    <ResponsiveModal
      open={isOpen}
      onClose={close}
      title="Report this review"
      description="We hide reviews that break the rules, not ones that are negative."
    >
      {session ? (
        <form onSubmit={send} className="flex flex-col gap-4">
          <Field>
            <FieldLabel htmlFor="report-reason">What&apos;s wrong?</FieldLabel>
            <FormSelect
              id="report-reason"
              options={REASON_OPTIONS}
              value={reason}
              onValueChange={setReason}
              className="h-10 text-base data-[size=default]:h-10 md:text-sm"
            />
          </Field>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              className="h-10 flex-1 text-sm"
              onClick={close}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="h-10 flex-1 text-sm"
              disabled={isSending}
            >
              {isSending ? "Sending…" : "Report"}
            </Button>
          </div>
        </form>
      ) : (
        <LogInToReview
          title="Log in to report it"
          description="Nobody is told who reported a review."
          nextPath={`${pathname}?${searchParams}`}
        />
      )}
    </ResponsiveModal>
  )
}
