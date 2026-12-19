import { Section, Text } from "@react-email/components"
import { ROLE_ABILITIES, ROLE_LABELS, type TeamRole } from "@/lib/admin-roles"
import EmailButton from "./email-button"
import EmailLayout from "./email-layout"
import { EMAIL_COLORS, emailHeading, emailText } from "./email-theme"

export interface TeamInviteEmailProps {
  inviterName: string
  email: string
  role: TeamRole
  adminUrl: string
}

export function getTeamInviteSubject({ inviterName }: TeamInviteEmailProps) {
  return `${inviterName} invited you to the DropSpot team`
}

/** Sent when a super admin invites someone to the admin. */
export default function TeamInviteEmail({
  inviterName,
  email,
  role,
  adminUrl,
}: TeamInviteEmailProps) {
  const roleName = ROLE_LABELS[role].toLowerCase()

  return (
    <EmailLayout
      preview={`Join as ${role === "editor" ? "an" : "a"} ${roleName} and help map Hyderabad's hidden gems.`}
      reason={`You got this email because ${inviterName} invited ${email} to the DropSpot team. If you weren't expecting it, you can ignore it.`}
    >
      <Text style={emailHeading}>You&apos;re invited to the DropSpot team</Text>
      <Text style={emailText}>
        {inviterName} invited you to help run DropSpot as{" "}
        {role === "editor" ? "an" : "a"} <strong>{roleName}</strong>. You can{" "}
        {ROLE_ABILITIES[role]}.
      </Text>

      <Section
        style={{
          margin: "0 0 24px",
          padding: "16px 18px",
          borderRadius: "10px",
          backgroundColor: EMAIL_COLORS.highlight,
        }}
      >
        <Text style={{ ...emailText, margin: "0 0 4px", fontWeight: 600 }}>
          How to get in
        </Text>
        <Text
          style={{ ...emailText, margin: 0, color: EMAIL_COLORS.mutedText }}
        >
          Open the admin and log in with <strong>{email}</strong>, using Google
          or an email code. Another address won&apos;t have access.
        </Text>
      </Section>

      <EmailButton href={adminUrl}>Open the admin</EmailButton>
    </EmailLayout>
  )
}
