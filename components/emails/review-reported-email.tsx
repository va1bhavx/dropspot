import { Text } from "@react-email/components"
import EmailButton from "./email-button"
import EmailLayout from "./email-layout"
import { emailHeading, emailText } from "./email-theme"

export interface ReviewReportedEmailProps {
  placeName: string
  /** Such as "Spam or an advert" */
  reasonLabel: string
  reviewsUrl: string
}

export function getReviewReportedSubject({
  placeName,
}: ReviewReportedEmailProps) {
  return `A review of ${placeName} was reported`
}

/** Sent to editors and super admins when someone reports a review. */
export default function ReviewReportedEmail({
  placeName,
  reasonLabel,
  reviewsUrl,
}: ReviewReportedEmailProps) {
  return (
    <EmailLayout
      preview={`${reasonLabel}: a review of ${placeName}`}
      reason="You got this email because you're an editor or super admin on the DropSpot team."
    >
      <Text style={emailHeading}>A review was reported</Text>
      <Text style={emailText}>
        Someone reported a review of <strong>{placeName}</strong>. The reason:{" "}
        {reasonLabel.toLowerCase()}.
      </Text>
      <Text style={emailText}>
        Hide it if it breaks the rules, or keep it. A negative review that
        follows the rules stays.
      </Text>
      <EmailButton href={reviewsUrl}>Check the review</EmailButton>
    </EmailLayout>
  )
}
