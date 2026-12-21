"use client"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { getReviewsUrl } from "@/hooks/use-place-reviews"
import { useSavedSpots } from "@/hooks/use-saved-spots"
import type { Place } from "@/lib/places"
import {
  hasContactDetails,
  REVIEW_LIMITS,
  VERDICT_EMOJIS,
  VERDICT_LABELS,
  VERDICTS,
  type Verdict,
} from "@/lib/review-rules"
import { saveSpot } from "@/lib/saved-spots"
import type { PublicReview } from "@/lib/server/reviews"
import { useState } from "react"
import { toast } from "sonner"
import DeleteReviewButton from "./delete-review-button"
import DishPicker from "./dish-picker"
import { REVIEW_CHOICE_CLASS } from "./review-choice-class"

interface ReviewFormProps {
  place: Place
  /** Their review, when they're changing it */
  own: PublicReview | null
  accountName: string
  onCancel: () => void
  onDone: () => void
}

export default function ReviewForm({
  place,
  own,
  accountName,
  onCancel,
  onDone,
}: ReviewFormProps) {
  const isVisited = useSavedSpots().statuses[place.id] === "visited"
  const [verdict, setVerdict] = useState<Verdict | null>(own?.verdict ?? null)
  const [dishes, setDishes] = useState(own?.dishes ?? [])
  const [ownPick, setOwnPick] = useState(own?.ownPick ?? null)
  const [tip, setTip] = useState(own?.tip ?? "")
  const [showsName, setShowsName] = useState(!own || own.authorName !== null)
  const [isChecked, setIsChecked] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const firstName = accountName.trim().split(/\s+/)[0]
  const hasDetails = hasContactDetails(tip)

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    setIsChecked(true)
    if (!verdict || hasDetails || hasContactDetails(ownPick ?? "")) return

    setIsSaving(true)
    const reply = await fetch(getReviewsUrl(place.id), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ verdict, dishes, ownPick, tip, showsName }),
    }).catch(() => null)
    setIsSaving(false)

    if (!reply?.ok) {
      const { error } = (await reply?.json().catch(() => ({}))) ?? {}
      toast.error(
        error ?? "Couldn't save it. Check your connection and try again."
      )
      return
    }
    // They've been there, so their map should say so
    if (!isVisited) saveSpot(place.id, "visited")
    toast.success(own ? "Review updated" : "Thanks! Your review is up.", {
      description: isVisited ? undefined : "We marked it as visited too.",
    })
    onDone()
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-5" noValidate>
      <Field data-invalid={(isChecked && !verdict) || undefined}>
        <FieldTitle id="review-verdict">Is it worth it?</FieldTitle>
        <ToggleGroup
          aria-labelledby="review-verdict"
          value={verdict ? [verdict] : []}
          onValueChange={([next]) => {
            // Pressing the chosen one again sends an empty list, so ignore it
            if (next) setVerdict(next as Verdict)
          }}
          className="w-full"
        >
          {VERDICTS.map((value) => (
            <ToggleGroupItem
              key={value}
              value={value}
              variant="outline"
              className={`${REVIEW_CHOICE_CLASS} min-w-0 flex-1 px-1`}
            >
              <span aria-hidden="true">{VERDICT_EMOJIS[value]}</span>
              {VERDICT_LABELS[value]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        {isChecked && !verdict && <FieldError>Pick one.</FieldError>}
      </Field>

      <DishPicker
        options={place.mustTry}
        dishes={dishes}
        onDishesChange={setDishes}
        ownPick={ownPick}
        onOwnPickChange={setOwnPick}
      />

      <Field data-invalid={hasDetails || undefined}>
        <FieldLabel htmlFor="review-tip">
          A tip for others{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </FieldLabel>
        <Textarea
          id="review-tip"
          value={tip}
          onChange={(event) => setTip(event.target.value)}
          maxLength={REVIEW_LIMITS.tip}
          placeholder="Go after 9 pm. The line is shorter."
          aria-invalid={hasDetails || undefined}
          className="min-h-20 text-base md:text-sm"
        />
        {hasDetails ? (
          <FieldError>Leave out links, emails and phone numbers.</FieldError>
        ) : (
          <FieldDescription>
            {REVIEW_LIMITS.tip - tip.length} letters left
          </FieldDescription>
        )}
      </Field>

      {firstName ? (
        <Field orientation="horizontal">
          <FieldLabel htmlFor="review-shows-name" className="flex-1">
            Show my first name ({firstName})
          </FieldLabel>
          <Switch
            id="review-shows-name"
            checked={showsName}
            onCheckedChange={setShowsName}
          />
        </Field>
      ) : (
        <p className="text-xs text-muted-foreground">
          It shows as &quot;A DropSpot user&quot;. Add a name in your profile to
          show it here.
        </p>
      )}

      <p className="text-xs text-muted-foreground">
        Everyone can read your review, even without an account.
      </p>

      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          className="h-10 flex-1 text-sm"
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          className="h-10 flex-1 text-sm"
          disabled={isSaving}
        >
          {isSaving ? "Saving…" : own ? "Save" : "Post review"}
        </Button>
      </div>
      {own && <DeleteReviewButton placeId={place.id} onDeleted={onDone} />}
    </form>
  )
}
