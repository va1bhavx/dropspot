import { canPublish } from "@/lib/admin-roles"
import { getPageRange, type PageRequest } from "@/lib/pagination"
import type { ReportReason } from "@/lib/review-rules"
import { and, count, countDistinct, desc, eq, sql } from "drizzle-orm"
import { AdminError, requireAdmin } from "./admin-access"
import { db } from "./db"
import { authUsers } from "./db/neon-auth"
import { places, reviewChanges, reviewReports, reviews } from "./db/schema"

// Editors and super admins look after reviews, as they do feedback

/** One page of reviews: reported ones first, then the newest. */
export async function listAdminReviews(request: PageRequest) {
  await requireAdmin(canPublish)
  const [{ total }] = await db.select({ total: count() }).from(reviews)
  const { page, offset } = getPageRange(request, total)

  // Reports the team hasn't decided on. Not who sent them.
  const waiting = db
    .select({
      reviewId: reviewReports.reviewId,
      reasons: sql<
        ReportReason[]
      >`array_agg(distinct ${reviewReports.reason})`.as("reasons"),
      reportCount: count().as("report_count"),
    })
    .from(reviewReports)
    .where(eq(reviewReports.isHandled, false))
    .groupBy(reviewReports.reviewId)
    .as("waiting")

  const rows = await db
    .select({
      id: reviews.id,
      placeId: reviews.placeId,
      placeName: places.name,
      verdict: reviews.verdict,
      dishes: reviews.dishes,
      ownPick: reviews.ownPick,
      tip: reviews.tip,
      isHidden: reviews.isHidden,
      createdAt: reviews.createdAt,
      authorName: authUsers.name,
      authorEmail: authUsers.email,
      reasons: waiting.reasons,
      reportCount: waiting.reportCount,
    })
    .from(reviews)
    .innerJoin(places, eq(places.id, reviews.placeId))
    .innerJoin(authUsers, eq(authUsers.id, reviews.userId))
    .leftJoin(waiting, eq(waiting.reviewId, reviews.id))
    .orderBy(
      sql`${waiting.reviewId} is not null desc`,
      desc(reviews.createdAt),
      desc(reviews.id)
    )
    .limit(request.pageSize)
    .offset(offset)

  return { rows, total, page }
}

export type AdminReview = Awaited<
  ReturnType<typeof listAdminReviews>
>["rows"][number]

export async function countReportedReviews() {
  await requireAdmin(canPublish)
  const [{ total }] = await db
    .select({ total: countDistinct(reviewReports.reviewId) })
    .from(reviewReports)
    .where(eq(reviewReports.isHandled, false))
  return total
}

export type ReviewDecision = "hide" | "show" | "keep"

const DECISIONS = {
  hide: { action: "hidden", isHidden: true },
  show: { action: "shown", isHidden: false },
  keep: { action: "kept", isHidden: false },
} as const

/** Hides, shows or keeps a review. Any of them settles its reports. */
export async function decideReview(id: number, decision: ReviewDecision) {
  const admin = await requireAdmin(canPublish)
  const { action, isHidden } = DECISIONS[decision]
  const changed = await db
    .update(reviews)
    .set({ isHidden })
    .where(eq(reviews.id, id))
    .returning({ id: reviews.id })
  if (changed.length === 0) {
    throw new AdminError("That review doesn't exist anymore.")
  }

  await db.batch([
    db
      .update(reviewReports)
      .set({ isHandled: true })
      .where(
        and(eq(reviewReports.reviewId, id), eq(reviewReports.isHandled, false))
      ),
    db.insert(reviewChanges).values({ reviewId: id, userId: admin.id, action }),
  ])
}
