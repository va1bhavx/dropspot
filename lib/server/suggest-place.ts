import { and, count, eq, sql } from "drizzle-orm"
import { after } from "next/server"
import type { z } from "zod"
import type { myPlaceSchema, status } from "./account-changes"
import { changeAccountData } from "./account-data"
import { db } from "./db"
import { placeSuggestions } from "./db/schema"
import { emailEditorsAboutSuggestion } from "./place-emails"
import { notifyEditors } from "./push-notifications"

export const SUGGESTIONS_PER_DAY = 5

export type SuggestResult = { isSent: true } | { isSent: false; error: string }

/**
 * Sends someone's own place to the team to check. `userId` must come from the
 * session. Their note isn't shown to the team: they wrote it for themselves.
 */
export async function suggestPlace(
  userId: string,
  place: z.infer<typeof myPlaceSchema>,
  spotStatus: z.infer<typeof status>
): Promise<SuggestResult> {
  const [[existing], [today]] = await db.batch([
    db
      .select({ id: placeSuggestions.id })
      .from(placeSuggestions)
      .where(
        and(
          eq(placeSuggestions.userId, userId),
          eq(placeSuggestions.myPlaceId, place.id)
        )
      ),
    db
      .select({ value: count() })
      .from(placeSuggestions)
      .where(
        and(
          eq(placeSuggestions.userId, userId),
          sql`${placeSuggestions.createdAt} > now() - interval '1 day'`
        )
      ),
  ])
  if (existing) return { isSent: true }
  if (today.value >= SUGGESTIONS_PER_DAY) {
    return {
      isSent: false,
      error: `You can suggest ${SUGGESTIONS_PER_DAY} places a day. Try again tomorrow. Your spot is saved.`,
    }
  }

  // The same change the browser sends when saving, so the spot is surely
  // saved first, even if that request hasn't arrived yet
  await changeAccountData(userId, {
    type: "add-my-place",
    place,
    status: spotStatus,
  })
  const [added] = await db
    .insert(placeSuggestions)
    .values({
      userId,
      myPlaceId: place.id,
      name: place.name,
      lat: place.lat,
      lng: place.lng,
      area: place.area,
      link: place.link,
    })
    .onConflictDoNothing()
    .returning({ id: placeSuggestions.id })

  if (added) {
    after(() =>
      emailEditorsAboutSuggestion({
        id: added.id,
        name: place.name,
        area: place.area,
      })
    )
    after(() =>
      notifyEditors({
        title: `New place suggested: ${place.name}`,
        body: place.area
          ? `In ${place.area}. Tap to check it.`
          : "Tap to check it.",
        path: `/admin/suggestions/${added.id}`,
      })
    )
  }
  return { isSent: true }
}
