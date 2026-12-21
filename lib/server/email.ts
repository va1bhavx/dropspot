import { EMAIL_FROM } from "@/lib/emails"
import { render } from "@react-email/components"
import { Resend } from "resend"

interface SendEmailOptions {
  to: string | string[]
  subject: string
  /** A component from `components/emails/` */
  email: React.ReactElement
  /** Resend sends only one email a day for the same key */
  idempotencyKey?: string
}

/**
 * Sends an email through Resend. Never throws: it returns whether the email
 * was sent, so the change that caused it is kept even if sending fails.
 */
export async function sendEmail({
  to,
  subject,
  email,
  idempotencyKey,
}: SendEmailOptions) {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    console.error("Email not sent: RESEND_API_KEY is missing.")
    return false
  }

  try {
    const [html, text] = await Promise.all([
      render(email),
      render(email, { plainText: true }),
    ])
    const { error } = await new Resend(apiKey).emails.send(
      { from: EMAIL_FROM, to, subject, html, text },
      { idempotencyKey }
    )
    if (error) {
      console.error("Email not sent:", error.message)
      return false
    }
    return true
  } catch (error) {
    console.error("Email not sent:", error)
    return false
  }
}
