import { Section, Text } from "@react-email/components"
import EmailLayout from "./email-layout"
import { EMAIL_COLORS, emailHeading, emailText } from "./email-theme"

export interface ErrorAlertEmailProps {
  source: "server" | "browser"
  where: string
  message: string
  details?: string
  browser?: string
}

export function getErrorAlertSubject({ where }: ErrorAlertEmailProps) {
  return `Something broke on DropSpot: ${where}`
}

/** Sent to super admins when a page or the server breaks. */
export default function ErrorAlertEmail({
  source,
  where,
  message,
  details,
  browser,
}: ErrorAlertEmailProps) {
  return (
    <EmailLayout
      preview={message}
      reason="You got this email because you're a super admin of DropSpot."
    >
      <Text style={emailHeading}>Something broke on DropSpot</Text>
      <Text style={emailText}>
        {source === "server"
          ? "Our server had an error on "
          : "Someone saw an error screen on "}
        <strong>{where}</strong>.
      </Text>

      <Section
        style={{
          margin: "0 0 24px",
          padding: "16px 18px",
          borderRadius: "10px",
          backgroundColor: EMAIL_COLORS.highlight,
        }}
      >
        <Text style={{ ...emailText, margin: 0, fontWeight: 600 }}>
          {message}
        </Text>
        {details && (
          <Text
            style={{
              ...emailText,
              margin: "12px 0 0",
              fontFamily: "monospace",
              fontSize: "12px",
              lineHeight: "18px",
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
              color: EMAIL_COLORS.mutedText,
            }}
          >
            {details}
          </Text>
        )}
        {browser && (
          <Text
            style={{
              ...emailText,
              margin: "12px 0 0",
              fontSize: "13px",
              lineHeight: "20px",
              color: EMAIL_COLORS.mutedText,
            }}
          >
            Browser: {browser}
          </Text>
        )}
      </Section>

      <Text style={{ ...emailText, color: EMAIL_COLORS.mutedText }}>
        We email about the same error at most once a day, even if it keeps
        happening. Every error is in your project&apos;s Logs on Vercel, so look
        there soon: they&apos;re kept for a short time.
      </Text>
    </EmailLayout>
  )
}
