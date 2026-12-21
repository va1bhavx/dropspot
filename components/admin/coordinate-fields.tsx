"use client"

import RequiredMark from "@/components/shared/required-mark"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  parseCoordinatePair,
  parseCoordinates,
  roundPin,
} from "@/lib/coordinates"
import type { Coordinates } from "@/lib/distance"
import { useId, useState } from "react"

interface CoordinateFieldsProps {
  /** Null until it's set */
  position: Coordinates | null
  onPositionChange: (position: Coordinates) => void
  error?: string
}

interface Draft {
  lat: string
  lng: string
  /** The position this text goes with */
  position: Coordinates | null
}

function toText(position: Coordinates | null) {
  if (!position) return { lat: "", lng: "" }
  const { lat, lng } = roundPin(position)
  return { lat: String(lat), lng: String(lng) }
}

/**
 * Latitude and longitude to type, or to paste together from Google Maps.
 * Sends `lat` and `lng` with the form.
 */
export default function CoordinateFields({
  position,
  onPositionChange,
  error,
}: CoordinateFieldsProps) {
  const id = useId()
  const [draft, setDraft] = useState<Draft | null>(null)
  // Keep what's being typed, such as "17.40", until the pin moves another way
  const text = draft?.position === position ? draft : toText(position)
  const hasText = text.lat.trim() !== "" && text.lng.trim() !== ""
  const isWrong = hasText && !parseCoordinates(text.lat, text.lng)
  const isInvalid = isWrong || Boolean(error)

  const change = (lat: string, lng: string) => {
    const typed = parseCoordinates(lat, lng)
    setDraft({ lat, lng, position: typed ?? position })
    if (typed) onPositionChange(typed)
  }

  const inputFor = (name: "lat" | "lng", label: string, example: string) => (
    <Field data-invalid={isInvalid || undefined}>
      <FieldLabel htmlFor={`${id}-${name}`}>
        {label}
        <RequiredMark />
      </FieldLabel>
      <Input
        id={`${id}-${name}`}
        name={name}
        inputMode="decimal"
        autoComplete="off"
        value={text[name]}
        onChange={({ target }) =>
          name === "lat"
            ? change(target.value, text.lng)
            : change(text.lat, target.value)
        }
        onPaste={(event) => {
          const pair = parseCoordinatePair(event.clipboardData.getData("text"))
          if (!pair) return
          event.preventDefault()
          change(String(pair.lat), String(pair.lng))
        }}
        // Enter would send the whole place form
        onKeyDown={(event) => {
          if (event.key === "Enter") event.preventDefault()
        }}
        placeholder={example}
        aria-invalid={isInvalid || undefined}
        className="h-9 text-sm"
      />
    </Field>
  )

  return (
    <div className="flex flex-col gap-1.5">
      <div className="grid grid-cols-2 gap-3">
        {inputFor("lat", "Latitude", "17.361602")}
        {inputFor("lng", "Longitude", "78.474642")}
      </div>
      {isInvalid ? (
        <FieldError>
          {isWrong
            ? "Use two numbers, such as 17.361602 and 78.474642."
            : error}
        </FieldError>
      ) : (
        <FieldDescription>
          In Google Maps on a computer, right-click the exact spot and click the
          numbers to copy them. Paste them into either box.
        </FieldDescription>
      )}
    </div>
  )
}
