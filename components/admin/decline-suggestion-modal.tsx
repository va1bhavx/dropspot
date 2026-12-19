"use client"

import { declineSuggestionAction } from "@/app/admin/suggestions/actions"
import ResponsiveModal from "@/components/shared/responsive-modal"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import { useUrlModal } from "@/hooks/use-url-modal"
import { useState, useTransition } from "react"
import { toast } from "sonner"

interface DeclineSuggestionModalProps {
  suggestionId: number
  placeName: string
}

/** Asks for an optional reason before a suggestion is turned down. */
export default function DeclineSuggestionModal({
  suggestionId,
  placeName,
}: DeclineSuggestionModalProps) {
  const { isOpen, close } = useUrlModal("decline-suggestion")
  const [reason, setReason] = useState("")
  const [isSaving, startSaving] = useTransition()

  const decline = () =>
    startSaving(async () => {
      const result = await declineSuggestionAction(suggestionId, reason)
      if (result.message) {
        toast.error(result.message)
        return
      }
      toast.success("Done. It stays on their own map only.")
      close()
    })

  return (
    <ResponsiveModal
      open={isOpen}
      onClose={close}
      title="Not adding it?"
      description="They aren't emailed. It stays on their own map."
    >
      <div className="flex flex-col gap-4 text-sm">
        <Field>
          <FieldLabel htmlFor="decline-reason">
            Why not?{" "}
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
          </FieldLabel>
          <Textarea
            id="decline-reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            maxLength={300}
            placeholder={`${placeName} is a chain.`}
            className="text-sm"
          />
          <FieldDescription>Only the team sees this.</FieldDescription>
        </Field>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" className="h-9" onClick={close}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            className="h-9"
            disabled={isSaving}
            onClick={decline}
          >
            {isSaving ? "Saving…" : "Not adding it"}
          </Button>
        </div>
      </div>
    </ResponsiveModal>
  )
}
