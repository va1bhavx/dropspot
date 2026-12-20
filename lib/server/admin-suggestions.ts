import { canPublish } from "@/lib/admin-roles"
import { getPageRange, type PageRequest } from "@/lib/pagination"
import { and, asc, count, desc, eq, sql } from "drizzle-orm"
import { AdminError, requireAdmin } from "./admin-access"
import { db } from "./db"
import { collectionSpots, placeSuggestions, spots } from "./db/schema"

// Editors and super admins check suggestions, as they check drafts

// What the team sees. Not who suggested it: they don't need to know.
const teamColumns = {
  id: placeSuggestions.id,
  name: placeSuggestions.name,
  area: placeSuggestions.area,
  lat: placeSuggestions.lat,
  lng: placeSuggestions.lng,
  link: placeSuggestions.link,
  status: placeSuggestions.status,
  placeId: placeSuggestions.placeId,
  declineReason: placeSuggestions.declineReason,
  createdAt: placeSuggestions.createdAt,
}

/** One page of suggestions: waiting ones first, then the newest. */
export async function listSuggestions(request: PageRequest) {
  await requireAdmin(canPublish)
  const [{ total }] = await db.select({ total: count() }).from(placeSuggestions)
  const { page, offset } = getPageRange(request, total)

  const rows = await db
    .select(teamColumns)
    .from(placeSuggestions)
    .orderBy(
      sql`${placeSuggestions.status} = 'waiting' desc`,
      desc(placeSuggestions.createdAt),
      desc(placeSuggestions.id)
    )
    .limit(request.pageSize)
    .offset(offset)

  return { rows, total, page }
}

export type AdminSuggestion = Awaited<
  ReturnType<typeof listSuggestions>
>["rows"][number]

export async function getSuggestion(id: number) {
  await requireAdmin(canPublish)
  const [suggestion] = await db
    .select(teamColumns)
    .from(placeSuggestions)
    .where(eq(placeSuggestions.id, id))
  return suggestion ?? null
}

/** A suggestion nobody has acted on yet, to fill in a new draft. */
export async function getWaitingSuggestion(id: number) {
  await requireAdmin(canPublish)
  const [suggestion] = await db
    .select()
    .from(placeSuggestions)
    .where(
      and(eq(placeSuggestions.id, id), eq(placeSuggestions.status, "waiting"))
    )
  return suggestion ?? null
}

export async function countWaitingSuggestions() {
  await requireAdmin(canPublish)
  const rows = await db
    .select({ id: placeSuggestions.id })
    .from(placeSuggestions)
    .where(eq(placeSuggestions.status, "waiting"))
  return rows.length
}

export async function declineSuggestion(id: number, reason: string) {
  const admin = await requireAdmin(canPublish)
  const declined = await db
    .update(placeSuggestions)
    .set({
      status: "declined",
      declineReason: reason.trim().slice(0, 300) || null,
      reviewedBy: admin.id,
      reviewedAt: new Date(),
    })
    .where(
      and(eq(placeSuggestions.id, id), eq(placeSuggestions.status, "waiting"))
    )
    .returning({ id: placeSuggestions.id })
  if (declined.length === 0) {
    throw new AdminError("Someone already acted on this. Reload the page.")
  }
}

/** Stops a draft being made from a suggestion that was already used. */
export async function requireWaitingSuggestion(suggestionId: number) {
  if (!(await getWaitingSuggestion(suggestionId))) {
    throw new AdminError("This suggestion was already used. Reload the page.")
  }
}

/**
 * Used by `createPlace` when a draft is made from a suggestion. Not async: it
 * returns the update unrun, so it's saved together with the draft.
 */
export function markSuggestionDrafted(
  suggestionId: number,
  placeId: string,
  adminId: string
) {
  return db
    .update(placeSuggestions)
    .set({
      status: "drafted",
      placeId,
      reviewedBy: adminId,
      reviewedAt: new Date(),
    })
    .where(eq(placeSuggestions.id, suggestionId))
}

/**
 * Called by `changePlaceStatus` when a place is published. Each suggestion
 * behind it is marked added, and the person's own spot becomes this place,
 * keeping its status and lists. Returns who suggested it, to email them.
 */
export async function completeSuggestions(placeId: string) {
  await requireAdmin(canPublish)
  const suggestions = await db
    .update(placeSuggestions)
    .set({ status: "added" })
    .where(
      and(
        eq(placeSuggestions.placeId, placeId),
        eq(placeSuggestions.status, "drafted")
      )
    )
    .returning({
      userId: placeSuggestions.userId,
      myPlaceId: placeSuggestions.myPlaceId,
    })

  for (const { userId, myPlaceId } of suggestions) {
    await replaceOwnSpot(userId, myPlaceId, placeId)
  }
  return suggestions.map((suggestion) => suggestion.userId)
}

/** Moves someone's own spot onto the published place, then removes their copy. */
async function replaceOwnSpot(
  userId: string,
  myPlaceId: string,
  placeId: string
) {
  const [[ownSpot], listRows] = await db.batch([
    db
      .select({ status: spots.status })
      .from(spots)
      .where(and(eq(spots.userId, userId), eq(spots.placeId, myPlaceId))),
    db
      .select({ collectionId: collectionSpots.collectionId })
      .from(collectionSpots)
      .where(
        and(
          eq(collectionSpots.userId, userId),
          eq(collectionSpots.placeId, myPlaceId)
        )
      )
      .orderBy(asc(collectionSpots.position)),
  ])
  // They removed it in the meantime, so there's nothing to move
  if (!ownSpot) return

  await db.batch([
    // If they already saved our place, keep what they chose there
    db
      .insert(spots)
      .values({ userId, placeId, status: ownSpot.status })
      .onConflictDoNothing(),
    ...listRows.map(({ collectionId }) =>
      db
        .insert(collectionSpots)
        .values({ userId, collectionId, placeId })
        .onConflictDoNothing()
    ),
    // Removing the old spot removes their own place and its list entries too
    db
      .delete(spots)
      .where(and(eq(spots.userId, userId), eq(spots.placeId, myPlaceId))),
  ])
}
