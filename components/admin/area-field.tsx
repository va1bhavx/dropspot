"use client"

import FormSelect from "@/components/shared/form-select"
import RequiredMark from "@/components/shared/required-mark"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NEW_AREA } from "@/lib/place-input"
import { useState } from "react"

interface AreaFieldProps {
  areas: { id: string; name: string }[]
  defaultValue?: string
  errors?: string[]
  newAreaErrors?: string[]
}

/** Pick an area, or choose "New area" and type one. */
export default function AreaField({
  areas,
  defaultValue,
  errors,
  newAreaErrors,
}: AreaFieldProps) {
  const [areaId, setAreaId] = useState(defaultValue ?? "")
  const options = [
    ...areas.map((area) => ({ value: area.id, label: area.name })),
    { value: NEW_AREA, label: "New area…" },
  ]

  return (
    <>
      <Field data-invalid={Boolean(errors) || undefined}>
        <FieldLabel htmlFor="place-area">
          Area <RequiredMark />
        </FieldLabel>
        <FormSelect
          id="place-area"
          name="areaId"
          options={options}
          value={areaId}
          onValueChange={setAreaId}
          placeholder="Pick an area"
          isInvalid={Boolean(errors)}
        />
        <FieldError errors={errors?.map((message) => ({ message }))} />
      </Field>
      {areaId === NEW_AREA && (
        <Field data-invalid={Boolean(newAreaErrors) || undefined}>
          <FieldLabel htmlFor="place-new-area">
            New area name <RequiredMark />
          </FieldLabel>
          <Input
            id="place-new-area"
            name="newAreaName"
            aria-invalid={Boolean(newAreaErrors) || undefined}
            className="h-9 text-sm"
          />
          <FieldError errors={newAreaErrors?.map((message) => ({ message }))} />
        </Field>
      )}
    </>
  )
}
