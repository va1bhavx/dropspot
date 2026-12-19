import { eq } from "drizzle-orm"
import { z } from "zod"
import { db } from "./db"
import { profiles } from "./db/schema"

export const emailSettingsSchema = z.object({
  suggestionUpdates: z.boolean(),
  feedbackUpdates: z.boolean(),
})

export type EmailSettings = z.infer<typeof emailSettingsSchema>

/** Which emails one person wants. Everything is on until they turn it off. */
export async function getEmailSettings(userId: string): Promise<EmailSettings> {
  const [profile] = await db
    .select({
      suggestionUpdates: profiles.emailSuggestionUpdates,
      feedbackUpdates: profiles.emailFeedbackUpdates,
    })
    .from(profiles)
    .where(eq(profiles.userId, userId))
  return profile ?? { suggestionUpdates: true, feedbackUpdates: true }
}

/** `userId` must come from the session, never from the request. */
export async function saveEmailSettings(
  userId: string,
  settings: EmailSettings
) {
  const values = {
    emailSuggestionUpdates: settings.suggestionUpdates,
    emailFeedbackUpdates: settings.feedbackUpdates,
  }
  await db
    .insert(profiles)
    .values({ userId, ...values })
    .onConflictDoUpdate({ target: profiles.userId, set: values })
}
