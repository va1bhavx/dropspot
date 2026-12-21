import {
  Field,
  FieldDescription,
  FieldError,
  FieldTitle,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Toggle } from "@/components/ui/toggle"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { hasContactDetails, REVIEW_LIMITS } from "@/lib/review-rules"
import { Add01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { REVIEW_CHOICE_CLASS } from "./review-choice-class"

interface DishPickerProps {
  /** The place's "Must try" */
  options: string[]
  dishes: string[]
  onDishesChange: (dishes: string[]) => void
  /** Their own favourite, or null while its box is closed */
  ownPick: string | null
  onOwnPickChange: (ownPick: string | null) => void
}

/** Picking what's good at a place, or typing something we don't list. */
export default function DishPicker({
  options,
  dishes,
  onDishesChange,
  ownPick,
  onOwnPickChange,
}: DishPickerProps) {
  const isOpen = ownPick !== null
  const hasDetails = isOpen && hasContactDetails(ownPick)

  return (
    <Field>
      <FieldTitle id="review-dishes">
        What&apos;s good here?{" "}
        <span className="font-normal text-muted-foreground">(optional)</span>
      </FieldTitle>
      <div className="flex flex-wrap gap-2">
        {options.length > 0 && (
          <ToggleGroup
            multiple
            aria-labelledby="review-dishes"
            value={dishes}
            onValueChange={onDishesChange}
            className="contents"
          >
            {options.map((dish) => (
              <ToggleGroupItem
                key={dish}
                value={dish}
                variant="outline"
                className={`${REVIEW_CHOICE_CLASS} h-10 px-3`}
              >
                {dish}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        )}
        <Toggle
          variant="outline"
          pressed={isOpen}
          onPressedChange={(isPressed) =>
            onOwnPickChange(isPressed ? "" : null)
          }
          className={`${REVIEW_CHOICE_CLASS} h-10 px-3`}
        >
          <HugeiconsIcon icon={Add01Icon} aria-hidden="true" />
          {options.length > 0 ? "Something else" : "Add your favourite"}
        </Toggle>
      </div>
      {isOpen && (
        <>
          <Input
            // Only when they just opened it, not when they edit a review
            autoFocus={ownPick === ""}
            aria-label="Your favourite thing here"
            aria-invalid={hasDetails || undefined}
            value={ownPick}
            onChange={(event) => onOwnPickChange(event.target.value)}
            maxLength={REVIEW_LIMITS.ownPick}
            placeholder="Your favourite thing here"
            className="h-10 text-base md:text-sm"
          />
          {hasDetails ? (
            <FieldError>Leave out links, emails and phone numbers.</FieldError>
          ) : (
            <FieldDescription>
              If many people love it, we may add it to Must try.
            </FieldDescription>
          )}
        </>
      )}
    </Field>
  )
}
