"use client"

import PageSection from "@/components/shared/page-section"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { useEffect, useState } from "react"
import { toast } from "sonner"

interface EmailSettings {
  suggestionUpdates: boolean
  feedbackUpdates: boolean
}

const SWITCHES: {
  key: keyof EmailSettings
  label: string
  description: string
}[] = [
  {
    key: "suggestionUpdates",
    label: "When a place I suggested is added",
    description: "We email you once it's on DropSpot.",
  },
  {
    key: "feedbackUpdates",
    label: "Updates on my feedback",
    description: "We email you when the team moves a report you sent.",
  },
]

type Loaded = EmailSettings | "loading" | "failed"

async function saveEmailSettings(settings: EmailSettings) {
  const reply = await fetch("/api/account/email-settings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(settings),
  }).catch(() => null)
  return reply?.ok ?? false
}

/** The emails a logged-in person can turn off. Saved in their account. */
export default function EmailSettings() {
  const [settings, setSettings] = useState<Loaded>("loading")

  useEffect(() => {
    fetch("/api/account/email-settings", { cache: "no-store" })
      .then((reply) => (reply.ok ? reply.json() : "failed"))
      .then(setSettings)
      .catch(() => setSettings("failed"))
  }, [])

  const handleChange = async (next: EmailSettings) => {
    const previous = settings
    // Show the change at once, and undo it if it couldn't be saved
    setSettings(next)
    if (!(await saveEmailSettings(next))) {
      setSettings(previous)
      toast.error("Couldn't save that. Check your connection and try again.")
    }
  }

  return (
    <PageSection
      title="Emails"
      description="Login code emails are always sent, because you need them to log in."
    >
      {settings === "loading" && <Skeleton className="h-38" />}
      {settings === "failed" && (
        <p className="text-sm text-muted-foreground">
          Couldn&apos;t load your email settings. Refresh the page to try again.
        </p>
      )}
      {typeof settings === "object" &&
        SWITCHES.map(({ key, label, description }) => (
          <Field
            key={key}
            orientation="horizontal"
            className="rounded-lg border p-3"
          >
            <FieldContent>
              <FieldLabel htmlFor={`email-${key}`}>{label}</FieldLabel>
              <FieldDescription>{description}</FieldDescription>
            </FieldContent>
            <Switch
              id={`email-${key}`}
              checked={settings[key]}
              onCheckedChange={(isOn) =>
                handleChange({ ...settings, [key]: isOn })
              }
            />
          </Field>
        ))}
    </PageSection>
  )
}
