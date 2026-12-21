import { desc, eq } from "drizzle-orm"
import { getAccountData } from "./account-data"
import { db } from "./db"
import { authUsers } from "./db/neon-auth"
import { placeSuggestions } from "./db/schema"
import { getEmailSettings } from "./email-settings"
import { listOwnFeedback } from "./feedback"
import { listOwnPushDevices } from "./push-devices"
import { listOwnReviewReports, listOwnReviews } from "./reviews"

/** Everything DropSpot keeps about one person, for "Download my data". */
export async function getAccountExport(userId: string) {
  const [
    [account],
    savedData,
    suggestions,
    feedback,
    emailSettings,
    notificationDevices,
    reviews,
    reviewReports,
  ] = await Promise.all([
    db
      .select({
        name: authUsers.name,
        image: authUsers.image,
        email: authUsers.email,
      })
      .from(authUsers)
      .where(eq(authUsers.id, userId)),
    getAccountData(userId),
    db
      .select({
        name: placeSuggestions.name,
        lat: placeSuggestions.lat,
        lng: placeSuggestions.lng,
        area: placeSuggestions.area,
        link: placeSuggestions.link,
        status: placeSuggestions.status,
        suggestedAt: placeSuggestions.createdAt,
      })
      .from(placeSuggestions)
      .where(eq(placeSuggestions.userId, userId))
      .orderBy(desc(placeSuggestions.createdAt)),
    listOwnFeedback(userId),
    getEmailSettings(userId),
    listOwnPushDevices(userId),
    listOwnReviews(userId),
    listOwnReviewReports(userId),
  ])

  return {
    downloadedAt: new Date().toISOString(),
    account,
    ...savedData,
    suggestions,
    feedback,
    emailSettings,
    notificationDevices,
    reviews,
    reviewReports,
  }
}
