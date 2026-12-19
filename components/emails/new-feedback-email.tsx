import { Text } from "@react-email/components"
import EmailButton from "./email-button"
import EmailLayout from "./email-layout"
import { emailHeading, emailText } from "./email-theme"

export interface NewFeedbackEmailProps {
  /** Bug, Idea, Update or Task */
  typeLabel: string
  title: string
  reviewUrl: string
}

export function getNewFeedbackSubject({
  typeLabel,
  title,
}: NewFeedbackEmailProps) {
  return `New ${typeLabel.toLowerCase()} on the Feedback board: ${title}`
}

/** Sent to editors and super admins when someone sends a report. */
export default function NewFeedbackEmail({
  typeLabel,
  title,
  reviewUrl,
}: NewFeedbackEmailProps) {
  return (
    <EmailLayout
      preview={`${typeLabel}: ${title}`}
      reason="You got this email because you're an editor or super admin on the DropSpot team."
    >
      <Text style={emailHeading}>New feedback</Text>
      <Text style={emailText}>
        Someone sent a {typeLabel.toLowerCase()}: <strong>{title}</strong>
      </Text>
      <Text style={emailText}>
        It&apos;s in the New column. Move it along when you start on it, and
        they&apos;ll get an email.
      </Text>
      <EmailButton href={reviewUrl}>Open the report</EmailButton>
    </EmailLayout>
  )
}
