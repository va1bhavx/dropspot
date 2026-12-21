"use client"

import { savePlaceAction, type ActionResult } from "@/app/admin/places/actions"
import FormSelect from "@/components/shared/form-select"
import RequiredMark from "@/components/shared/required-mark"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { VIBES } from "@/data/place-filters"
import { checkPlaceForm } from "@/lib/place-input"
import type { AdminPlace, PlaceFormOptions } from "@/lib/server/admin-places"
import type { AdminSuggestion } from "@/lib/server/admin-suggestions"
import { useState, useTransition } from "react"
import { flushSync } from "react-dom"
import { toast } from "sonner"
import AreaField from "./area-field"
import PlacePosition from "./place-position"

interface PlaceFormProps {
  /** Leave out to add a new place */
  place?: AdminPlace
  options: PlaceFormOptions
  /** Contributors can't change a place once it's published */
  isLocked: boolean
  /** A suggestion to start a new place from */
  suggestion?: AdminSuggestion
}

const PRICE_OPTIONS = [1, 2, 3, 4].map((level) => ({
  value: String(level),
  label: "₹".repeat(level),
}))

/** Vibes are a group, so the first checkbox stands for all of them. */
const FIRST_PROBLEM =
  '[aria-invalid="true"], [data-invalid="true"] [role="checkbox"]'

export default function PlaceForm({
  place,
  options,
  isLocked,
  suggestion,
}: PlaceFormProps) {
  const [result, setResult] = useState<ActionResult>({})
  const [isSaving, startSaving] = useTransition()
  const [cityId, setCityId] = useState(
    place?.cityId ?? options.cities[0]?.id ?? ""
  )
  const city =
    options.cities.find((item) => item.id === cityId) ?? options.cities[0]
  const errors = result.fieldErrors ?? {}
  const startPosition = place ?? suggestion
  // A suggested area is plain text, so use it only if it matches one of ours
  const suggestedAreaId = options.areas.find(
    (area) =>
      area.cityId === cityId &&
      area.name.toLowerCase() === suggestion?.area?.toLowerCase()
  )?.id

  const errorsFor = (name: string) =>
    errors[name]?.map((message) => ({ message }))

  // A small helper keeps every text field the same. All of them are required.
  const textField = (
    name: keyof AdminPlace,
    label: string,
    props: React.ComponentProps<"input"> = {}
  ) => (
    <Field data-invalid={Boolean(errors[name]) || undefined}>
      <FieldLabel htmlFor={`place-${name}`}>
        {label}
        <RequiredMark />
      </FieldLabel>
      <Input
        id={`place-${name}`}
        name={name}
        defaultValue={
          place
            ? String(place[name] ?? "")
            : name === "name"
              ? (suggestion?.name ?? "")
              : ""
        }
        aria-invalid={Boolean(errors[name]) || undefined}
        className="h-9 text-sm"
        {...props}
      />
      <FieldError errors={errorsFor(name)} />
    </Field>
  )

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        const form = event.currentTarget
        const formData = new FormData(form)
        // Checked here first, so mistakes show at once. The server checks again.
        const { data, ...problems } = checkPlaceForm(formData)
        if (!data) {
          // Shown right away, so the first one can be focused
          flushSync(() => setResult(problems))
          form.querySelector<HTMLElement>(FIRST_PROBLEM)?.focus()
          toast.error(problems.message)
          return
        }
        startSaving(async () => {
          const saved = await savePlaceAction(place?.id ?? null, formData)
          setResult(saved)
          if (saved.message) toast.error(saved.message)
          else toast.success("Saved")
        })
      }}
    >
      {suggestion && (
        <input type="hidden" name="suggestionId" value={suggestion.id} />
      )}
      <p className="mb-4 text-xs text-muted-foreground">
        Fields with a <span className="text-destructive">*</span> are required.
      </p>
      <fieldset
        disabled={isLocked || isSaving}
        className="grid gap-6 lg:grid-cols-2"
      >
        <FieldGroup>
          {textField("name", "Name", { placeholder: "Cafe Niloufer" })}
          <div className="grid grid-cols-[1fr_6rem] gap-3">
            {textField("type", "Type", { placeholder: "Irani cafe" })}
            {textField("emoji", "Emoji", { placeholder: "🫖" })}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="place-city">
                City <RequiredMark />
              </FieldLabel>
              <FormSelect
                id="place-city"
                name="cityId"
                options={options.cities.map(({ id, name }) => ({
                  value: id,
                  label: name,
                }))}
                value={cityId}
                onValueChange={setCityId}
              />
            </Field>
            <AreaField
              // Starts again when the city changes
              key={cityId}
              areas={options.areas.filter((area) => area.cityId === cityId)}
              defaultValue={
                place?.cityId === cityId ? place.areaId : suggestedAreaId
              }
              errors={errors.areaId}
              newAreaErrors={errors.newAreaName}
            />
          </div>

          <Field data-invalid={Boolean(errors.priceLevel) || undefined}>
            <FieldLabel htmlFor="place-price">
              Price <RequiredMark />
            </FieldLabel>
            <FormSelect
              id="place-price"
              name="priceLevel"
              options={PRICE_OPTIONS}
              defaultValue={String(place?.priceLevel ?? 2)}
              className="w-32"
            />
            <FieldError errors={errorsFor("priceLevel")} />
          </Field>

          <FieldSet data-invalid={Boolean(errors.vibes) || undefined}>
            <FieldLegend variant="label" className="flex gap-2">
              Vibes, up to four <RequiredMark />
            </FieldLegend>
            <div className="grid grid-cols-2 gap-2">
              {VIBES.map((vibe) => (
                <Label
                  key={vibe.value}
                  className="flex items-center gap-2 text-sm font-normal"
                >
                  <Checkbox
                    name="vibes"
                    value={vibe.value}
                    defaultChecked={place?.vibes.includes(vibe.value)}
                  />
                  {vibe.label}
                </Label>
              ))}
            </div>
            <FieldError errors={errorsFor("vibes")} />
          </FieldSet>

          <Field data-invalid={Boolean(errors.description) || undefined}>
            <FieldLabel htmlFor="place-description">
              Description <RequiredMark />
            </FieldLabel>
            <Textarea
              id="place-description"
              name="description"
              rows={3}
              defaultValue={place?.description}
              aria-invalid={Boolean(errors.description) || undefined}
              className="text-sm"
            />
            <FieldError errors={errorsFor("description")} />
          </Field>

          <Field data-invalid={Boolean(errors.mustTry) || undefined}>
            <FieldLabel htmlFor="place-must-try">
              Must try, one per line
            </FieldLabel>
            <Textarea
              id="place-must-try"
              name="mustTry"
              rows={3}
              defaultValue={place?.mustTry.join("\n")}
              className="text-sm"
            />
            <FieldError errors={errorsFor("mustTry")} />
          </Field>

          {textField("bestTime", "Best time to go", {
            placeholder: "Weekday mornings",
          })}

          <Field data-invalid={Boolean(errors.tip) || undefined}>
            <FieldLabel htmlFor="place-tip">
              Good to know <RequiredMark />
            </FieldLabel>
            <Textarea
              id="place-tip"
              name="tip"
              rows={2}
              defaultValue={place?.tip}
              aria-invalid={Boolean(errors.tip) || undefined}
              className="text-sm"
            />
            <FieldError errors={errorsFor("tip")} />
          </Field>
        </FieldGroup>

        <div className="flex flex-col gap-3">
          {city && (
            <PlacePosition
              place={place}
              initialPosition={
                startPosition
                  ? { lat: startPosition.lat, lng: startPosition.lng }
                  : null
              }
              city={{
                name: city.name,
                lat: city.centerLat,
                lng: city.centerLng,
              }}
              errors={errors}
            />
          )}
          <Button type="submit" className="h-10 text-sm lg:self-start">
            {isSaving ? "Saving…" : place ? "Save changes" : "Save as draft"}
          </Button>
          {result.message && (
            <p role="alert" className="text-sm text-destructive">
              {result.message}
            </p>
          )}
        </div>
      </fieldset>
    </form>
  )
}
