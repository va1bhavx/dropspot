"use client"

import TurnOnButton from "@/components/notifications/turn-on-button"
import PageSection from "@/components/shared/page-section"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"
import { useIsTeamMember } from "@/hooks/use-is-team-member"
import { useNotifications } from "@/hooks/use-notifications"
import type { NotificationChoices } from "@/lib/notification-choices"
import {
  saveNotificationChoices,
  turnOffNotifications,
  type NotificationStatus,
} from "@/lib/notifications"
import { toast } from "sonner"

interface NotificationSettingsProps {
  isLoggedIn: boolean
}

interface ChoiceSwitch {
  key: keyof NotificationChoices
  label: string
  description: string
}

const EVERYONE_SWITCHES: ChoiceSwitch[] = [
  {
    key: "newPlaces",
    label: "New places",
    description: "At most one a day.",
  },
  {
    key: "messages",
    label: "Picks and news from DropSpot",
    description: "Such as spots for the weekend.",
  },
  {
    key: "nudges",
    label: "Food ideas",
    description: "Up to 4 a week, when you might be deciding where to go.",
  },
]

const LOGGED_IN_SWITCH: ChoiceSwitch = {
  key: "ownUpdates",
  label: "My suggestions and feedback",
  description: "When a place you suggested is added, or your report moves.",
}

const TEAM_SWITCH: ChoiceSwitch = {
  key: "teamAlerts",
  label: "Team alerts",
  description: "When there's something to check, or your draft goes live.",
}

/** What to do when notifications can't be turned on here. */
const PROBLEMS: Partial<Record<NotificationStatus, string>> = {
  blocked:
    "Notifications are blocked for DropSpot. Allow them in your browser's site settings, then refresh this page.",
  "needs-install":
    "On iPhone and iPad, install DropSpot first, as shown above. Then open it from your Home Screen and turn notifications on here.",
  unsupported:
    "This browser can't show our notifications. Try Chrome, Edge, Firefox or Safari.",
}

async function tryTo(change: () => Promise<void>) {
  try {
    await change()
  } catch {
    toast.error("Couldn't save that. Check your connection and try again.")
  }
}

/** Notifications on this device. Each phone or computer has its own choices. */
export default function NotificationSettings({
  isLoggedIn,
}: NotificationSettingsProps) {
  const { status, choices } = useNotifications()
  const isTeamMember = useIsTeamMember()
  const switches = [
    ...EVERYONE_SWITCHES,
    ...(isLoggedIn ? [LOGGED_IN_SWITCH] : []),
    ...(isTeamMember ? [TEAM_SWITCH] : []),
  ]
  const problem = status && PROBLEMS[status]

  return (
    <PageSection
      title="Notifications"
      description="On this device only. Turn them on separately on your other ones."
    >
      {problem && <p className="text-sm text-muted-foreground">{problem}</p>}
      {status === "off" && (
        <>
          <p className="text-sm text-muted-foreground">
            New spots, news, and a food idea up to 4 times a week. Once
            they&apos;re on, you can choose which ones you get.
          </p>
          <TurnOnButton />
        </>
      )}
      {status === "on" && (
        <>
          {switches.map(({ key, label, description }) => (
            <Field
              key={key}
              orientation="horizontal"
              className="rounded-lg border p-3"
            >
              <FieldContent>
                <FieldLabel htmlFor={`notify-${key}`}>{label}</FieldLabel>
                <FieldDescription>{description}</FieldDescription>
              </FieldContent>
              <Switch
                id={`notify-${key}`}
                checked={choices[key] ?? false}
                onCheckedChange={(isOn) =>
                  tryTo(() =>
                    saveNotificationChoices({ ...choices, [key]: isOn })
                  )
                }
              />
            </Field>
          ))}
          <Button
            variant="outline"
            className="h-10 text-sm"
            onClick={() => tryTo(turnOffNotifications)}
          >
            Turn off notifications
          </Button>
        </>
      )}
    </PageSection>
  )
}
