import { Text } from "@react-email/components"
import EmailButton from "./email-button"
import EmailLayout from "./email-layout"
import { emailHeading, emailText } from "./email-theme"

export interface NewDraftEmailProps {
  authorName: string
  placeName: string
  placeType: string
  reviewUrl: string
}

export function getNewDraftSubject({ placeName }: NewDraftEmailProps) {
  return `New place to check: ${placeName}`
}

/** Sent to editors and super admins when a contributor adds a place. */
export default function NewDraftEmail({
  authorName,
  placeName,
  placeType,
  reviewUrl,
}: NewDraftEmailProps) {
  return (
    <EmailLayout
      preview={`${authorName} added ${placeName}. It's waiting for an editor.`}
      reason="You got this email because you're an editor or super admin on the DropSpot team."
    >
      <Text style={emailHeading}>A new place is waiting</Text>
      <Text style={emailText}>
        {authorName} added <strong>{placeName}</strong> (
        {placeType.toLowerCase()}) as a draft. It isn&apos;t on the site yet.
      </Text>
      <Text style={emailText}>
        Check the details and the pin. When it&apos;s right, tick the checklist
        and publish it.
      </Text>
      <EmailButton href={reviewUrl}>Check the draft</EmailButton>
    </EmailLayout>
  )
}
