"use client"

import { moveFeedbackAction } from "@/app/admin/feedback/actions"
import FormSelect from "@/components/shared/form-select"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import {
  FEEDBACK_LIMITS,
  FEEDBACK_STATUSES,
  FEEDBACK_STATUS_LABELS,
  type FeedbackStatus,
} from "@/lib/feedback-rules"
import { useState, useTransition } from "react"
import { toast } from "sonner"

interface MoveFeedbackFormProps {
  feedbackId: number
  status: FeedbackStatus
}

/** Moves a report to another column, with a note everyone sees. */
export default function MoveFeedbackForm({
  feedbackId,
  status,
}: MoveFeedbackFormProps) {
  const options = FEEDBACK_STATUSES.filter((option) => option !== status).map(
    (option) => ({ value: option, label: FEEDBACK_STATUS_LABELS[option] })
  )
  const [toStatus, setToStatus] = useState<FeedbackStatus>(
    options[0].value as FeedbackStatus
  )
  const [note, setNote] = useState("")
  const [isSaving, startSaving] = useTransition()
  const isNoteNeeded = toStatus === "closed" && !note.trim()

  // onSubmit, not a form action, so a failed save keeps what was typed
  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (isNoteNeeded) return
    startSaving(async () => {
      const result = await moveFeedbackAction(feedbackId, toStatus, note)
      if (result.message) {
        toast.error(result.message)
        return
      }
      setNote("")
      toast.success(`Moved to ${FEEDBACK_STATUS_LABELS[toStatus]}`, {
        description:
          "We'll email the person who sent it, unless they turned that off.",
      })
    })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex max-w-xl flex-col gap-4 rounded-xl border bg-card p-4"
    >
      <FieldGroup className="gap-4">
        <Field>
          <FieldLabel htmlFor="move-to">Move to</FieldLabel>
          <FormSelect
            id="move-to"
            options={options}
            value={toStatus}
            onValueChange={(value) => setToStatus(value as FeedbackStatus)}
          />
        </Field>
        <Field data-invalid={isNoteNeeded || undefined}>
          <FieldLabel htmlFor="move-note">
            Note{" "}
            {toStatus !== "closed" && (
              <span className="font-normal text-muted-foreground">
                (optional)
              </span>
            )}
          </FieldLabel>
          <Textarea
            id="move-note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={FEEDBACK_LIMITS.note}
            placeholder={
              toStatus === "closed"
                ? "We can't reproduce this. Tell us more if it happens again."
                : "Fixed in today's release."
            }
            className="text-sm"
          />
          <FieldDescription>
            Everyone on the board sees it, and it goes in the email.
            {toStatus === "closed" &&
              " Closing needs a note, so people know why."}
          </FieldDescription>
        </Field>
      </FieldGroup>
      <Button
        type="submit"
        className="h-9 self-start"
        disabled={isSaving || isNoteNeeded}
      >
        {isSaving ? "Moving…" : "Move it"}
      </Button>
    </form>
  )
}
