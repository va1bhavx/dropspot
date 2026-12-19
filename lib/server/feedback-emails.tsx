import FeedbackUpdateEmail, {
  getFeedbackUpdateSubject,
} from "@/components/emails/feedback-update-email"
import NewFeedbackEmail, {
  getNewFeedbackSubject,
} from "@/components/emails/new-feedback-email"
import { ADMIN_URL } from "@/lib/emails"
import {
  FEEDBACK_STATUS_LABELS,
  FEEDBACK_TYPE_LABELS,
  type FeedbackStatus,
  type FeedbackType,
} from "@/lib/feedback-rules"
import { SITE_URL } from "@/lib/seo"
import { eq } from "drizzle-orm"
import { db } from "./db"
import { authUsers } from "./db/neon-auth"
import { profiles } from "./db/schema"
import { sendEmail } from "./email"
import { getEditorEmails } from "./place-emails"

// These run after the change is saved (with `after()`), as place emails do

/** Tells every editor and super admin that someone sent a report. */
export async function emailEditorsAboutFeedback(report: {
  id: number
  type: FeedbackType
  title: string
}) {
  const details = {
    typeLabel: FEEDBACK_TYPE_LABELS[report.type],
    title: report.title,
    reviewUrl: `${ADMIN_URL}/feedback/${report.id}`,
  }
  const recipients = await getEditorEmails()
  // One email each, so nobody sees the others' addresses
  await Promise.all(
    recipients.map((to) =>
      sendEmail({
        to,
        subject: getNewFeedbackSubject(details),
        email: <NewFeedbackEmail {...details} />,
      })
    )
  )
}

/** Tells whoever sent a report that it moved, unless they turned that off. */
export async function emailReporterAboutMove(
  userId: string,
  move: { title: string; status: FeedbackStatus; note: string | null }
) {
  const [person] = await db
    .select({
      email: authUsers.email,
      // No profile (after "Clear my data") means the default: on
      wantsEmail: profiles.emailFeedbackUpdates,
    })
    .from(authUsers)
    .leftJoin(profiles, eq(profiles.userId, authUsers.id))
    .where(eq(authUsers.id, userId))
  if (!person || person.wantsEmail === false) return

  const details = {
    title: move.title,
    statusLabel: FEEDBACK_STATUS_LABELS[move.status],
    note: move.note,
    boardUrl: `${SITE_URL}/feedback`,
  }
  await sendEmail({
    to: person.email,
    subject: getFeedbackUpdateSubject(details),
    email: <FeedbackUpdateEmail {...details} />,
  })
}
