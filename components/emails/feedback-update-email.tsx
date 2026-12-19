import { Text } from "@react-email/components"
import EmailButton from "./email-button"
import EmailLayout from "./email-layout"
import { emailHeading, emailText } from "./email-theme"

export interface FeedbackUpdateEmailProps {
  title: string
  /** The column it moved to, such as "In progress" */
  statusLabel: string
  /** The team's note, if they wrote one */
  note: string | null
  boardUrl: string
}

export function getFeedbackUpdateSubject({
  title,
  statusLabel,
}: FeedbackUpdateEmailProps) {
  return `Your report "${title}" is now ${statusLabel.toLowerCase()}`
}

/** Sent to whoever sent a report, each time the team moves it. */
export default function FeedbackUpdateEmail({
  title,
  statusLabel,
  note,
  boardUrl,
}: FeedbackUpdateEmailProps) {
  return (
    <EmailLayout
      preview={`It moved to ${statusLabel}.`}
      reason="You got this email because you sent this report. You can turn these emails off in Settings."
    >
      <Text style={emailHeading}>Your report moved to {statusLabel}</Text>
      <Text style={emailText}>
        Thanks for telling us about <strong>{title}</strong>.
      </Text>
      {note && (
        <Text style={emailText}>
          Our note: <em>{note}</em>
        </Text>
      )}
      <EmailButton href={boardUrl}>See the Feedback board</EmailButton>
    </EmailLayout>
  )
}
