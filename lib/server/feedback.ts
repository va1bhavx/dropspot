import {
  FEEDBACK_LIMITS,
  FEEDBACK_TYPE_LABELS,
  FEEDBACK_TYPES,
} from "@/lib/feedback-rules"
import { and, count, desc, eq, gt, sql } from "drizzle-orm"
import { after } from "next/server"
import { z } from "zod"
import { db } from "./db"
import { feedback } from "./db/schema"
import { emailEditorsAboutFeedback } from "./feedback-emails"
import { notifyEditors } from "./push-notifications"

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullish()
    .transform((text) => text || null)

export const feedbackInputSchema = z.object({
  type: z.enum(FEEDBACK_TYPES),
  title: z.string().trim().min(1).max(FEEDBACK_LIMITS.title),
  description: z.string().trim().min(1).max(FEEDBACK_LIMITS.description),
  extra: optionalText(FEEDBACK_LIMITS.extra),
})

export type FeedbackInput = z.infer<typeof feedbackInputSchema>

/**
 * Adds a report to the New column and tells the team. `userId` must come from
 * the session. Returns an error to show when they've sent too many today.
 */
export async function sendFeedback(
  userId: string,
  input: FeedbackInput,
  browser: string | null
): Promise<{ error?: string }> {
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)
  const [today] = await db
    .select({ total: count() })
    .from(feedback)
    .where(and(eq(feedback.userId, userId), gt(feedback.createdAt, dayAgo)))
  if (today.total >= FEEDBACK_LIMITS.perDay) {
    return {
      error: `You can send ${FEEDBACK_LIMITS.perDay} reports a day. Try again tomorrow.`,
    }
  }

  const [report] = await db
    .insert(feedback)
    .values({ userId, ...input, browser: browser?.slice(0, 300) || null })
    .returning({ id: feedback.id, type: feedback.type, title: feedback.title })
  after(() => emailEditorsAboutFeedback(report))
  after(() =>
    notifyEditors({
      title: `New feedback: ${FEEDBACK_TYPE_LABELS[report.type]}`,
      body: report.title,
      path: `/admin/feedback/${report.id}`,
    })
  )
  return {}
}

/**
 * The board everyone logged in sees: every report the team hasn't hidden.
 * Never who sent them, only whether it was the person asking.
 */
export async function listFeedback(viewerId: string) {
  return db
    .select({
      id: feedback.id,
      type: feedback.type,
      title: feedback.title,
      description: feedback.description,
      extra: feedback.extra,
      status: feedback.status,
      latestNote: feedback.latestNote,
      createdAt: feedback.createdAt,
      isMine: sql<boolean>`${feedback.userId} = ${viewerId}`,
    })
    .from(feedback)
    .where(eq(feedback.isHidden, false))
    .orderBy(desc(feedback.updatedAt))
    .limit(500)
}

export type PublicFeedback = Awaited<ReturnType<typeof listFeedback>>[number]

/** One person's own reports, for "Download my data". */
export async function listOwnFeedback(userId: string) {
  return db
    .select({
      type: feedback.type,
      title: feedback.title,
      description: feedback.description,
      extra: feedback.extra,
      status: feedback.status,
      latestNote: feedback.latestNote,
      sentAt: feedback.createdAt,
    })
    .from(feedback)
    .where(eq(feedback.userId, userId))
    .orderBy(desc(feedback.createdAt))
}
