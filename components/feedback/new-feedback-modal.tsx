"use client"

import FormSelect from "@/components/shared/form-select"
import ResponsiveModal from "@/components/shared/responsive-modal"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useUrlModal } from "@/hooks/use-url-modal"
import {
  FEEDBACK_LIMITS,
  FEEDBACK_TYPES,
  FEEDBACK_TYPE_LABELS,
  type FeedbackType,
} from "@/lib/feedback-rules"
import { useState } from "react"
import { toast } from "sonner"

const TYPE_OPTIONS = FEEDBACK_TYPES.map((type) => ({
  value: type,
  label: FEEDBACK_TYPE_LABELS[type],
}))

interface NewFeedbackModalProps {
  /** Called after the report is sent, so the board can show it */
  onSent: () => void
}

export default function NewFeedbackModal({ onSent }: NewFeedbackModalProps) {
  const { isOpen, close } = useUrlModal("new-feedback")
  const [type, setType] = useState<FeedbackType>("bug")
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [extra, setExtra] = useState("")
  const [isChecked, setIsChecked] = useState(false)
  const [isSending, setIsSending] = useState(false)

  const isTitleMissing = !title.trim()
  const isDescriptionMissing = !description.trim()

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setIsChecked(true)
    if (isTitleMissing || isDescriptionMissing) return

    setIsSending(true)
    const reply = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, title, description, extra }),
    }).catch(() => null)
    setIsSending(false)

    if (!reply?.ok) {
      const { error } = (await reply?.json().catch(() => ({}))) ?? {}
      toast.error(
        error ?? "Couldn't send it. Check your connection and try again."
      )
      return
    }
    setTitle("")
    setDescription("")
    setExtra("")
    setIsChecked(false)
    close()
    onSent()
    toast.success("Sent. It's in the New column.", {
      description: "We'll email you when the team moves it.",
    })
  }

  return (
    <ResponsiveModal
      open={isOpen}
      onClose={close}
      title="New report"
      description="Tell us about a bug, or share an idea."
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <FieldGroup className="gap-4">
          <Field>
            <FieldLabel htmlFor="feedback-type">Type</FieldLabel>
            <FormSelect
              id="feedback-type"
              options={TYPE_OPTIONS}
              value={type}
              onValueChange={(value) => setType(value as FeedbackType)}
              className="h-10 text-base data-[size=default]:h-10 md:text-sm"
            />
          </Field>
          <Field data-invalid={(isChecked && isTitleMissing) || undefined}>
            <FieldLabel htmlFor="feedback-title">Title</FieldLabel>
            <Input
              id="feedback-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={FEEDBACK_LIMITS.title}
              placeholder="The map doesn't move on my phone"
              aria-invalid={(isChecked && isTitleMissing) || undefined}
              className="h-10 text-base md:text-sm"
            />
            {isChecked && isTitleMissing && (
              <FieldError>Give it a short title.</FieldError>
            )}
          </Field>
          <Field
            data-invalid={(isChecked && isDescriptionMissing) || undefined}
          >
            <FieldLabel htmlFor="feedback-description">Description</FieldLabel>
            <Textarea
              id="feedback-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={FEEDBACK_LIMITS.description}
              placeholder="What happened, and what did you expect?"
              aria-invalid={(isChecked && isDescriptionMissing) || undefined}
              className="min-h-24 text-base md:text-sm"
            />
            {isChecked && isDescriptionMissing && (
              <FieldError>
                Say what happened or what you&apos;d like.
              </FieldError>
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="feedback-extra">
              Anything else{" "}
              <span className="font-normal text-muted-foreground">
                (optional)
              </span>
            </FieldLabel>
            <Textarea
              id="feedback-extra"
              value={extra}
              onChange={(event) => setExtra(event.target.value)}
              maxLength={FEEDBACK_LIMITS.extra}
              placeholder="Your phone, or the steps to see it"
              className="min-h-16 text-base md:text-sm"
            />
          </Field>
        </FieldGroup>

        <Alert>
          <AlertDescription>
            Everyone on DropSpot can see this, without your name. Don&apos;t
            include personal details.
          </AlertDescription>
        </Alert>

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
            {isSending ? "Sending…" : "Create"}
          </Button>
        </div>
      </form>
    </ResponsiveModal>
  )
}
