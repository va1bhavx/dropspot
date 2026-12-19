"use client"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldContent,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import type { SpotStatus } from "@/data/spot-statuses"
import { authClient } from "@/lib/auth-client"
import { isWebLink, MY_PLACE_LIMITS } from "@/lib/my-place-rules"
import { useState } from "react"
import StatusPicker from "./status-picker"

export interface NewSpotDetails {
  name: string
  status: SpotStatus
  link: string | null
  note: string | null
  /** Also send it to the team to add to DropSpot */
  isSuggested: boolean
}

interface NewSpotFormProps {
  defaultName: string
  onBack: () => void
  onSave: (details: NewSpotDetails) => void
}

/** Adds https:// to "instagram.com/reel/..." so a pasted link still works */
function toLink(text: string) {
  const trimmed = text.trim()
  if (!trimmed) return null
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
}

/** Name the spot, then save it. Everything but the name is optional. */
export default function NewSpotForm({
  defaultName,
  onBack,
  onSave,
}: NewSpotFormProps) {
  const [name, setName] = useState(defaultName)
  const [status, setStatus] = useState<SpotStatus>("want-to-go")
  const [link, setLink] = useState("")
  const [note, setNote] = useState("")
  const [isSuggested, setIsSuggested] = useState(false)
  // Suggesting needs a login, so we can email them when it's added
  const isLoggedIn = Boolean(authClient.useSession().data)
  const [errors, setErrors] = useState({ name: false, link: false })

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const cleanLink = toLink(link)
    const nextErrors = {
      name: !name.trim(),
      link: cleanLink !== null && !isWebLink(cleanLink),
    }
    setErrors(nextErrors)
    if (nextErrors.name || nextErrors.link) return
    onSave({
      name: name.trim(),
      status,
      link: cleanLink,
      note: note.trim() || null,
      isSuggested: isLoggedIn && isSuggested,
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <FieldGroup className="gap-4">
        <Field data-invalid={errors.name || undefined}>
          <FieldLabel htmlFor="spot-name">What&apos;s it called?</FieldLabel>
          <Input
            id="spot-name"
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              setErrors((current) => ({ ...current, name: false }))
            }}
            maxLength={MY_PLACE_LIMITS.name}
            placeholder="Ram ki Bandi"
            autoComplete="off"
            autoFocus={!defaultName}
            aria-invalid={errors.name}
            className="h-10 text-base md:text-sm"
          />
          {errors.name && <FieldError>Give the spot a name.</FieldError>}
        </Field>

        <Field>
          <FieldLabel>Have you been?</FieldLabel>
          <StatusPicker value={status} onValueChange={setStatus} />
        </Field>

        <Field data-invalid={errors.link || undefined}>
          <FieldLabel htmlFor="spot-link">
            Link to the Reel or post{" "}
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
          </FieldLabel>
          <Input
            id="spot-link"
            type="url"
            inputMode="url"
            value={link}
            onChange={(event) => {
              setLink(event.target.value)
              setErrors((current) => ({ ...current, link: false }))
            }}
            maxLength={MY_PLACE_LIMITS.link}
            placeholder="https://www.instagram.com/reel/..."
            autoComplete="off"
            aria-invalid={errors.link}
            className="h-10 text-base md:text-sm"
          />
          {errors.link ? (
            <FieldError>Paste the full link, starting with https://</FieldError>
          ) : (
            <FieldDescription>
              So you can watch it again later.
            </FieldDescription>
          )}
        </Field>

        <Field>
          <FieldLabel htmlFor="spot-note">
            Note{" "}
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
          </FieldLabel>
          <Textarea
            id="spot-note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={MY_PLACE_LIMITS.note}
            placeholder="Try the Irani chai. Closes at 11 pm."
            className="min-h-20 text-base md:text-sm"
          />
        </Field>
        {isLoggedIn && (
          <Field orientation="horizontal" className="rounded-lg border p-3">
            <FieldContent>
              <FieldLabel htmlFor="spot-suggest">
                Suggest this place to DropSpot
              </FieldLabel>
              <FieldDescription>
                Our team checks it before it goes on the map. Your note stays
                private.
              </FieldDescription>
            </FieldContent>
            <Switch
              id="spot-suggest"
              checked={isSuggested}
              onCheckedChange={setIsSuggested}
            />
          </Field>
        )}
      </FieldGroup>

      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          className="h-10 flex-1 text-sm"
          onClick={onBack}
        >
          Back
        </Button>
        <Button type="submit" className="h-10 flex-1 text-sm">
          Save spot
        </Button>
      </div>
    </form>
  )
}
