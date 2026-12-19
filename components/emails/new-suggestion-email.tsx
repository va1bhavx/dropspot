import { Text } from "@react-email/components"
import EmailButton from "./email-button"
import EmailLayout from "./email-layout"
import { emailHeading, emailText } from "./email-theme"

export interface NewSuggestionEmailProps {
  placeName: string
  /** Null when we don't know the area */
  area: string | null
  reviewUrl: string
}

export function getNewSuggestionSubject({
  placeName,
}: NewSuggestionEmailProps) {
  return `New place suggested: ${placeName}`
}

/** Sent to editors and super admins when someone suggests one of their spots. */
export default function NewSuggestionEmail({
  placeName,
  area,
  reviewUrl,
}: NewSuggestionEmailProps) {
  return (
    <EmailLayout
      preview={`Someone suggested ${placeName}. Check it before it goes on the map.`}
      reason="You got this email because you're an editor or super admin on the DropSpot team."
    >
      <Text style={emailHeading}>A place was suggested</Text>
      <Text style={emailText}>
        Someone found <strong>{placeName}</strong>
        {area ? ` in ${area}` : ""} and suggested it for DropSpot.
      </Text>
      <Text style={emailText}>
        Check the pin and the post it came from. If it&apos;s a gem, turn it
        into a draft and fill in the rest.
      </Text>
      <EmailButton href={reviewUrl}>Check the suggestion</EmailButton>
    </EmailLayout>
  )
}
