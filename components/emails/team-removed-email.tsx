import { Text } from "@react-email/components"
import { SITE_URL } from "@/lib/seo"
import EmailButton from "./email-button"
import EmailLayout from "./email-layout"
import { emailHeading, emailText } from "./email-theme"

export interface TeamRemovedEmailProps {
  email: string
}

export function getTeamRemovedSubject() {
  return "Your access to the DropSpot admin has ended"
}

/** Sent when a super admin removes someone from the team. */
export default function TeamRemovedEmail({ email }: TeamRemovedEmailProps) {
  return (
    <EmailLayout
      preview="Thanks for helping map Hyderabad's hidden gems."
      reason={`You got this email because ${email} was on the DropSpot team.`}
    >
      <Text style={emailHeading}>Thanks for your help</Text>
      <Text style={emailText}>
        You no longer have access to the DropSpot admin. The places you added
        and your changes stay on DropSpot.
      </Text>
      <Text style={emailText}>
        Your own saved spots and lists aren&apos;t affected, and you can keep
        using DropSpot as before. If you think this is a mistake, contact the
        person who invited you.
      </Text>
      <EmailButton href={SITE_URL}>Go to DropSpot</EmailButton>
    </EmailLayout>
  )
}
