import { Text } from "@react-email/components"
import EmailButton from "./email-button"
import EmailLayout from "./email-layout"
import { emailHeading, emailText } from "./email-theme"

export interface SuggestionLiveEmailProps {
  placeName: string
  placeUrl: string
}

export function getSuggestionLiveSubject({
  placeName,
}: SuggestionLiveEmailProps) {
  return `${placeName} is now on DropSpot`
}

/** Sent to whoever suggested a place, when the team publishes it. */
export default function SuggestionLiveEmail({
  placeName,
  placeUrl,
}: SuggestionLiveEmailProps) {
  return (
    <EmailLayout
      preview="The place you suggested is on the map for everyone."
      reason="You got this email because you suggested this place on DropSpot."
    >
      <Text style={emailHeading}>Your suggestion is live</Text>
      <Text style={emailText}>
        We checked <strong>{placeName}</strong> and added it to DropSpot.
        Everyone can now find it on the map.
      </Text>
      <Text style={emailText}>
        It&apos;s still on your map, with the same status and lists, now with
        our details.
      </Text>
      <EmailButton href={placeUrl}>See it on DropSpot</EmailButton>
    </EmailLayout>
  )
}
