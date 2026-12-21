import ErrorAlertEmail, {
  getErrorAlertSubject,
} from "@/components/emails/error-alert-email"
import { cleanErrorText } from "@/lib/clean-error-text"
import { createHash } from "node:crypto"
import { sendEmail } from "./email"
import { isRateLimited } from "./rate-limit"
import { getSuperAdminEmails } from "./super-admins"

const DAY = 24 * 60 * 60 * 1000

/**
 * The most alerts a day, for the server and for browsers each. Login codes
 * share Resend's daily allowance, so a flood of errors must never use it up.
 */
const ALERTS_PER_DAY = 10

interface ErrorAlert {
  source: "server" | "browser"
  /** The page or route it happened on, without anything after the "?" */
  where: string
  message: string
  details?: string
  browser?: string
}

/** Emails the super admins that something broke. Only on the live site. */
export async function alertAboutError(alert: ErrorAlert) {
  if (process.env.VERCEL_ENV !== "production") return

  const { source } = alert
  const where = cleanErrorText(alert.where, 200)
  const message = cleanErrorText(alert.message, 500)
  const id = createHash("sha256")
    .update(`${where} ${message}`)
    .digest()
    .readUInt32BE()

  // The same error again, on this copy of the server
  if (isRateLimited(`error-alert-${source}-${id}`, 1, DAY)) return

  // Other copies can't see that count. Resend can: it refuses a key it has
  // seen in the last 24 hours, and there are only ALERTS_PER_DAY keys. Two
  // different errors may share a key, so the email says to check the logs.
  const slot = id % ALERTS_PER_DAY

  const details = {
    source,
    where,
    message,
    details: cleanErrorText(alert.details ?? "", 1500),
    browser: cleanErrorText(alert.browser ?? "", 200),
  }
  // One email each, so nobody sees the others' addresses
  await Promise.all(
    getSuperAdminEmails().map((to, index) =>
      sendEmail({
        to,
        subject: getErrorAlertSubject(details),
        email: <ErrorAlertEmail {...details} />,
        idempotencyKey: `error-alert/${source}/${slot}/${index}`,
      })
    )
  )
}
