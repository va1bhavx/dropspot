import { Text } from "@react-email/components"
import {
  ROLE_ABILITIES,
  ROLE_LABELS,
  withArticle,
  type TeamRole,
} from "@/lib/admin-roles"
import EmailButton from "./email-button"
import EmailLayout from "./email-layout"
import { emailHeading, emailText } from "./email-theme"

export interface TeamRoleChangedEmailProps {
  email: string
  role: TeamRole
  adminUrl: string
}

export function getTeamRoleChangedSubject({ role }: TeamRoleChangedEmailProps) {
  return `You're now ${withArticle(role)} on DropSpot`
}

/** Sent when a super admin changes someone's role. */
export default function TeamRoleChangedEmail({
  email,
  role,
  adminUrl,
}: TeamRoleChangedEmailProps) {
  const roleName = ROLE_LABELS[role].toLowerCase()

  return (
    <EmailLayout
      preview={`Your role in the DropSpot admin is now ${roleName}.`}
      reason={`You got this email because ${email} is on the DropSpot team.`}
    >
      <Text style={emailHeading}>Your role has changed</Text>
      <Text style={emailText}>
        You&apos;re now {role === "editor" ? "an" : "a"}{" "}
        <strong>{roleName}</strong> in the DropSpot admin. You can{" "}
        {ROLE_ABILITIES[role]}.
      </Text>
      <Text style={emailText}>
        The change is already active. Refresh the admin if it&apos;s open.
      </Text>
      <EmailButton href={adminUrl}>Open the admin</EmailButton>
    </EmailLayout>
  )
}
