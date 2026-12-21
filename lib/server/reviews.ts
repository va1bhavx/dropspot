import { isOurAvatar } from "@/data/avatars"
import {
  hasContactDetails,
  isSamePick,
  mergePicks,
  MIN_REVIEWS_FOR_SCORE,
  REPORT_REASONS,
  REVIEW_LIMITS,
  tidyPick,
  VERDICTS,
} from "@/lib/review-rules"
import type { Place } from "@/lib/places"
import { and, count, desc, eq, gt, or, sql } from "drizzle-orm"
import { after } from "next/server"
import { z } from "zod"
import { isSuperAdminEmail } from "./admin-access"
import { db } from "./db"
import { authUsers } from "./db/neon-auth"
import { places, reviewReports, reviews, teamMembers } from "./db/schema"
import { notifyEditors } from "./push-notifications"
import { emailEditorsAboutReport } from "./review-emails"

export const reviewInputSchema = z.object({
  verdict: z.enum(VERDICTS),
  dishes: z.array(z.string()).max(10),
  ownPick: z
    .string()
    .trim()
    .max(REVIEW_LIMITS.ownPick)
    .transform((ownPick) => tidyPick(ownPick) || null)
    .nullable(),
  tip: z
    .string()
    .trim()
    .max(REVIEW_LIMITS.tip)
    .transform((tip) => tip || null),
  showsName: z.boolean(),
})

export type ReviewInput = z.infer<typeof reviewInputSchema>

export const reportInputSchema = z.object({ reason: z.enum(REPORT_REASONS) })

const dayAgo = () => new Date(Date.now() - 24 * 60 * 60 * 1000)

type ReviewRow = Awaited<ReturnType<typeof listReviewRows>>[number]

/** Every review people may see, and the viewer's own even if it's hidden. */
function listReviewRows(placeId: string, viewerId: string | null) {
  return db
    .select({
      id: reviews.id,
      userId: reviews.userId,
      verdict: reviews.verdict,
      dishes: reviews.dishes,
      ownPick: reviews.ownPick,
      mustTry: places.mustTry,
      tip: reviews.tip,
      showsName: reviews.showsName,
      isHidden: reviews.isHidden,
      createdAt: reviews.createdAt,
      name: authUsers.name,
      image: authUsers.image,
      email: authUsers.email,
      isEmailVerified: authUsers.emailVerified,
      isMember: sql<boolean>`${teamMembers.email} is not null`,
    })
    .from(reviews)
    .innerJoin(places, eq(places.id, reviews.placeId))
    .innerJoin(authUsers, eq(authUsers.id, reviews.userId))
    .leftJoin(
      teamMembers,
      eq(teamMembers.email, sql`lower(${authUsers.email})`)
    )
    .where(
      and(
        eq(reviews.placeId, placeId),
        or(
          eq(reviews.isHidden, false),
          viewerId ? eq(reviews.userId, viewerId) : undefined
        )
      )
    )
    .orderBy(desc(reviews.createdAt), desc(reviews.id))
    .limit(500)
}

/**
 * What the browser gets. Never an email, a last name, a Google photo or an
 * account id: guests see this too.
 */
function toPublicReview(row: ReviewRow, viewerId: string | null) {
  const firstName = row.name.trim().split(/\s+/)[0]
  return {
    id: row.id,
    verdict: row.verdict,
    // The team may have added their favourite to "Must try" since
    ...mergePicks(row.dishes, row.ownPick, row.mustTry),
    tip: row.tip,
    createdAt: row.createdAt,
    authorName: row.showsName && firstName ? firstName : null,
    authorImage:
      row.showsName && row.image && isOurAvatar(row.image) ? row.image : null,
    // As for the admin itself: the email must be proven
    isTeam:
      row.isEmailVerified && (row.isMember || isSuperAdminEmail(row.email)),
    isMine: row.userId === viewerId,
    // Only their writer is ever sent a hidden review
    isHidden: row.isHidden,
  }
}

export type PublicReview = ReturnType<typeof toPublicReview>

/** The dishes people recommend, most recommended first. */
function countDishes(counted: PublicReview[]) {
  const totals = new Map<string, number>()
  for (const { dishes } of counted) {
    for (const dish of dishes) totals.set(dish, (totals.get(dish) ?? 0) + 1)
  }
  return [...totals]
    .map(([dish, total]) => ({ dish, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 3)
}

/** A place's reviews and its score. `viewerId` is null for a guest. */
export async function getPlaceReviews(
  placeId: string,
  viewerId: string | null
) {
  const rows = await listReviewRows(placeId, viewerId)
  const all = rows.map((row) => toPublicReview(row, viewerId))
  // Our own opinion shouldn't push the score up
  const counted = all.filter((review) => !review.isTeam && !review.isHidden)

  return {
    reviews: all.filter((review) => !review.isHidden),
    own: all.find((review) => review.isMine) ?? null,
    score:
      counted.length >= MIN_REVIEWS_FOR_SCORE
        ? {
            worthIt: counted.filter(({ verdict }) => verdict === "worth-it")
              .length,
            total: counted.length,
          }
        : null,
    topDishes: countDishes(counted),
  }
}

/**
 * Favourites people typed that "Must try" doesn't have, most typed first. For
 * the team only: nobody has checked them yet.
 */
export async function getOwnPicks(placeId: string) {
  const rows = await listReviewRows(placeId, null)
  const picks: { name: string; total: number }[] = []
  for (const row of rows) {
    const { ownPick, isTeam } = toPublicReview(row, null)
    if (!ownPick || isTeam) continue
    const same = picks.find((pick) => isSamePick(pick.name, ownPick))
    if (same) same.total++
    else picks.push({ name: ownPick, total: 1 })
  }
  return picks.sort((a, b) => b.total - a.total)
}

export type OwnPick = Awaited<ReturnType<typeof getOwnPicks>>[number]

export type PlaceReviews = Awaited<ReturnType<typeof getPlaceReviews>>

/**
 * Adds someone's review, or changes the one they have. `userId` must come from
 * the session. Returns an error to show when it can't be saved.
 */
export async function saveReview(
  userId: string,
  place: Place,
  input: ReviewInput
): Promise<{ error?: string }> {
  if (
    [input.tip, input.ownPick].some((text) => text && hasContactDetails(text))
  ) {
    return { error: "Leave out links, emails and phone numbers." }
  }

  const [[existing], [today]] = await Promise.all([
    db
      .select({ id: reviews.id })
      .from(reviews)
      .where(and(eq(reviews.placeId, place.id), eq(reviews.userId, userId))),
    db
      .select({ total: count() })
      .from(reviews)
      .where(and(eq(reviews.userId, userId), gt(reviews.createdAt, dayAgo()))),
  ])
  if (!existing && today.total >= REVIEW_LIMITS.perDay) {
    return {
      error: `You can review ${REVIEW_LIMITS.perDay} places a day. Try again tomorrow.`,
    }
  }

  const content = {
    verdict: input.verdict,
    // Only this place's dishes. Anything else goes in ownPick.
    ...mergePicks(
      place.mustTry.filter((dish) => input.dishes.includes(dish)),
      input.ownPick,
      place.mustTry
    ),
    tip: input.tip,
    showsName: input.showsName,
    updatedAt: new Date(),
  }
  await db
    .insert(reviews)
    .values({ userId, placeId: place.id, ...content })
    // A review the team hid stays hidden after an edit
    .onConflictDoUpdate({
      target: [reviews.placeId, reviews.userId],
      set: content,
    })
  return {}
}

/** `userId` must come from the session, so people can only delete their own. */
export async function deleteReview(userId: string, placeId: string) {
  await db
    .delete(reviews)
    .where(and(eq(reviews.placeId, placeId), eq(reviews.userId, userId)))
}

/**
 * Asks the team to look at a review. They're told about its first report
 * only, so many reports of one review don't fill their inbox.
 */
export async function reportReview(
  userId: string,
  reviewId: number,
  reason: z.infer<typeof reportInputSchema>["reason"]
): Promise<{ error?: string }> {
  const [[review], [today], [waiting]] = await Promise.all([
    db
      .select({ authorId: reviews.userId, placeName: places.name })
      .from(reviews)
      .innerJoin(places, eq(places.id, reviews.placeId))
      .where(and(eq(reviews.id, reviewId), eq(reviews.isHidden, false))),
    db
      .select({ total: count() })
      .from(reviewReports)
      .where(
        and(
          eq(reviewReports.userId, userId),
          gt(reviewReports.createdAt, dayAgo())
        )
      ),
    db
      .select({ total: count() })
      .from(reviewReports)
      .where(
        and(
          eq(reviewReports.reviewId, reviewId),
          eq(reviewReports.isHandled, false)
        )
      ),
  ])
  if (!review) return { error: "That review is already gone." }
  if (review.authorId === userId) {
    return { error: "This one is yours. You can delete it instead." }
  }
  if (today.total >= REVIEW_LIMITS.reportsPerDay) {
    return { error: "You've reported a lot today. Try again tomorrow." }
  }

  const added = await db
    .insert(reviewReports)
    .values({ reviewId, userId, reason })
    .onConflictDoNothing()
    .returning({ reviewId: reviewReports.reviewId })
  if (added.length === 0) return { error: "You already reported this one." }

  if (waiting.total === 0) {
    const report = { placeName: review.placeName, reason }
    after(() => emailEditorsAboutReport(report))
    after(() =>
      notifyEditors({
        title: "A review was reported",
        body: `At ${review.placeName}. Hide it or keep it.`,
        path: "/admin/reviews",
      })
    )
  }
  return {}
}

/** One person's own reviews, for "Download my data". */
export function listOwnReviews(userId: string) {
  return db
    .select({
      place: places.name,
      verdict: reviews.verdict,
      dishes: reviews.dishes,
      ownPick: reviews.ownPick,
      tip: reviews.tip,
      showsName: reviews.showsName,
      isHidden: reviews.isHidden,
      writtenAt: reviews.createdAt,
      changedAt: reviews.updatedAt,
    })
    .from(reviews)
    .innerJoin(places, eq(places.id, reviews.placeId))
    .where(eq(reviews.userId, userId))
    .orderBy(desc(reviews.createdAt))
}

/** The reviews one person reported, for "Download my data". */
export function listOwnReviewReports(userId: string) {
  return db
    .select({
      place: places.name,
      reason: reviewReports.reason,
      reportedAt: reviewReports.createdAt,
    })
    .from(reviewReports)
    .innerJoin(reviews, eq(reviews.id, reviewReports.reviewId))
    .innerJoin(places, eq(places.id, reviews.placeId))
    .where(eq(reviewReports.userId, userId))
    .orderBy(desc(reviewReports.createdAt))
}
