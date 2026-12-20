import { canPublish } from "@/lib/admin-roles"
import {
  FEEDBACK_LIMITS,
  FEEDBACK_STATUS_LABELS,
  type FeedbackStatus,
} from "@/lib/feedback-rules"
import { asc, desc, eq } from "drizzle-orm"
import { after } from "next/server"
import { AdminError, requireAdmin } from "./admin-access"
import { db } from "./db"
import { authUsers } from "./db/neon-auth"
import { feedback, feedbackChanges } from "./db/schema"
import { emailReporterAboutMove } from "./feedback-emails"
import { notifyReporterAboutMove } from "./push-notifications"

// Editors and super admins look after feedback, as they check suggestions

// What the team sees: the report, who sent it and their browser
const teamColumns = {
  id: feedback.id,
  type: feedback.type,
  title: feedback.title,
  description: feedback.description,
  extra: feedback.extra,
  status: feedback.status,
  latestNote: feedback.latestNote,
  browser: feedback.browser,
  isHidden: feedback.isHidden,
  createdAt: feedback.createdAt,
  senderName: authUsers.name,
  senderEmail: authUsers.email,
}

export async function listAdminFeedback() {
  await requireAdmin(canPublish)
  return db
    .select(teamColumns)
    .from(feedback)
    .innerJoin(authUsers, eq(authUsers.id, feedback.userId))
    .orderBy(desc(feedback.updatedAt))
    .limit(500)
}

export type AdminFeedback = Awaited<
  ReturnType<typeof listAdminFeedback>
>[number]

/** One report, with every move and who made it. */
export async function getAdminFeedback(id: number) {
  await requireAdmin(canPublish)
  const [[report], changes] = await Promise.all([
    db
      .select(teamColumns)
      .from(feedback)
      .innerJoin(authUsers, eq(authUsers.id, feedback.userId))
      .where(eq(feedback.id, id)),
    db
      .select({
        id: feedbackChanges.id,
        action: feedbackChanges.action,
        toStatus: feedbackChanges.toStatus,
        note: feedbackChanges.note,
        createdAt: feedbackChanges.createdAt,
        // A team member who has since deleted their account has no name
        byName: authUsers.name,
      })
      .from(feedbackChanges)
      .leftJoin(authUsers, eq(authUsers.id, feedbackChanges.userId))
      .where(eq(feedbackChanges.feedbackId, id))
      .orderBy(asc(feedbackChanges.id)),
  ])
  return report ? { ...report, changes } : null
}

/**
 * Moves a report to another column with an optional note, which everyone
 * sees. Closing needs a note, so people know why. Emails the person who sent it.
 */
export async function moveFeedback(
  id: number,
  toStatus: FeedbackStatus,
  note: string
) {
  const admin = await requireAdmin(canPublish)
  const cleanNote = note.trim().slice(0, FEEDBACK_LIMITS.note) || null
  if (toStatus === "closed" && !cleanNote) {
    throw new AdminError("Say why it's closed. Everyone sees the note.")
  }

  const [report] = await db
    .select({
      status: feedback.status,
      userId: feedback.userId,
      title: feedback.title,
    })
    .from(feedback)
    .where(eq(feedback.id, id))
  if (!report) throw new AdminError("That report doesn't exist anymore.")
  if (report.status === toStatus) {
    throw new AdminError(`It's already in ${FEEDBACK_STATUS_LABELS[toStatus]}.`)
  }

  await db.batch([
    db
      .update(feedback)
      // A note belongs to its move, so moving without one clears the old note
      .set({ status: toStatus, latestNote: cleanNote, updatedAt: new Date() })
      .where(eq(feedback.id, id)),
    db.insert(feedbackChanges).values({
      feedbackId: id,
      userId: admin.id,
      action: "moved",
      fromStatus: report.status,
      toStatus,
      note: cleanNote,
    }),
  ])
  const move = { title: report.title, status: toStatus, note: cleanNote }
  after(() => emailReporterAboutMove(report.userId, move))
  after(() => notifyReporterAboutMove(report.userId, move))
}

/** Hides a report from the public board, or shows it again. Nobody is emailed. */
export async function setFeedbackHidden(id: number, isHidden: boolean) {
  const admin = await requireAdmin(canPublish)
  const changed = await db
    .update(feedback)
    .set({ isHidden })
    .where(eq(feedback.id, id))
    .returning({ id: feedback.id })
  if (changed.length === 0) {
    throw new AdminError("That report doesn't exist anymore.")
  }
  await db.insert(feedbackChanges).values({
    feedbackId: id,
    userId: admin.id,
    action: isHidden ? "hidden" : "shown",
  })
}
