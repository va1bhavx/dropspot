import {
  Body,
  Container,
  Font,
  Head,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components"
import { SITE_URL } from "@/lib/seo"
import { EMAIL_COLORS, EMAIL_FONTS } from "./email-theme"

interface EmailLayoutProps {
  /** The grey line inbox apps show after the subject */
  preview: string
  children: React.ReactNode
  /** Why this person got the email, shown in the footer */
  reason: string
}

/** The frame of every DropSpot email: logo, white card and footer. */
export default function EmailLayout({
  preview,
  children,
  reason,
}: EmailLayoutProps) {
  return (
    <Html lang="en">
      <Head>
        {/* Apple Mail and iOS show DM Sans. Gmail and Outlook use the fallback. */}
        <Font
          fontFamily="DM Sans"
          fallbackFontFamily={["Helvetica", "Arial", "sans-serif"]}
          webFont={{
            url: "https://fonts.gstatic.com/s/dmsans/v17/rP2tp2ywxg089UriI5-g4vlH9VoD8CmcqZG40F9JadbnoEwAopxRSW32.woff2",
            format: "woff2",
          }}
          fontWeight={400}
          fontStyle="normal"
        />
      </Head>
      <Preview>{preview}</Preview>
      <Body
        style={{
          margin: 0,
          padding: "32px 12px",
          backgroundColor: EMAIL_COLORS.background,
          fontFamily: EMAIL_FONTS.body,
        }}
      >
        <Container style={{ maxWidth: "520px", margin: "0 auto" }}>
          <Section style={{ padding: "0 4px 20px" }}>
            <Link href={SITE_URL}>
              <Img
                src={`${SITE_URL}/email-logo.png`}
                width="40"
                height="40"
                alt="DropSpot"
              />
            </Link>
          </Section>

          <Section
            style={{
              padding: "32px",
              backgroundColor: EMAIL_COLORS.card,
              border: `1px solid ${EMAIL_COLORS.border}`,
              borderRadius: "14px",
            }}
          >
            {children}
          </Section>

          <Section style={{ padding: "20px 4px 0" }}>
            <Text style={footerText}>{reason}</Text>
            <Hr
              style={{ margin: "16px 0", borderColor: EMAIL_COLORS.border }}
            />
            <Text style={footerText}>
              <Link href={SITE_URL} style={footerLink}>
                DropSpot
              </Link>{" "}
              · Hidden gems in Hyderabad, on your own map
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}

const footerText = {
  margin: 0,
  fontSize: "12px",
  lineHeight: "18px",
  color: EMAIL_COLORS.mutedText,
}

const footerLink = {
  color: EMAIL_COLORS.mutedText,
  fontWeight: 600,
  textDecoration: "underline",
}
