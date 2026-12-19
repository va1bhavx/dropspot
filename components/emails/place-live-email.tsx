import { Text } from "@react-email/components"
import EmailButton from "./email-button"
import EmailLayout from "./email-layout"
import { emailHeading, emailText } from "./email-theme"

export interface PlaceLiveEmailProps {
  placeName: string
  publisherName: string
  placeUrl: string
}

export function getPlaceLiveSubject({ placeName }: PlaceLiveEmailProps) {
  return `${placeName} is now live on DropSpot`
}

/** Sent to the person who added a place, when someone else publishes it. */
export default function PlaceLiveEmail({
  placeName,
  publisherName,
  placeUrl,
}: PlaceLiveEmailProps) {
  return (
    <EmailLayout
      preview="The place you added is on the map for everyone."
      reason="You got this email because you added this place to DropSpot."
    >
      <Text style={emailHeading}>Your place is live</Text>
      <Text style={emailText}>
        {publisherName} checked and published <strong>{placeName}</strong>.
        Everyone can now find it on the map and save it.
      </Text>
      <Text style={emailText}>Thanks for adding it.</Text>
      <EmailButton href={placeUrl}>See it on DropSpot</EmailButton>
    </EmailLayout>
  )
}
