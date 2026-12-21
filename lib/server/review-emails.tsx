import ReviewReportedEmail, {
  getReviewReportedSubject,
} from "@/components/emails/review-reported-email"
import { ADMIN_URL } from "@/lib/emails"
import { REPORT_REASON_LABELS, type ReportReason } from "@/lib/review-rules"
import { sendEmail } from "./email"
import { getEditorEmails } from "./place-emails"

// Runs after the change is saved (with `after()`), as place emails do

/** Tells every editor and super admin that someone reported a review. */
export async function emailEditorsAboutReport(report: {
  placeName: string
  reason: ReportReason
}) {
  const details = {
    placeName: report.placeName,
    reasonLabel: REPORT_REASON_LABELS[report.reason],
    reviewsUrl: `${ADMIN_URL}/reviews`,
  }
  const recipients = await getEditorEmails()
  // One email each, so nobody sees the others' addresses
  await Promise.all(
    recipients.map((to) =>
      sendEmail({
        to,
        subject: getReviewReportedSubject(details),
        email: <ReviewReportedEmail {...details} />,
      })
    )
  )
}
