import { Button } from "@react-email/components"
import { EMAIL_COLORS } from "./email-theme"

interface EmailButtonProps {
  href: string
  children: React.ReactNode
}

/** The main action of an email. Use one per email. */
export default function EmailButton({ href, children }: EmailButtonProps) {
  return (
    <Button
      href={href}
      style={{
        display: "inline-block",
        padding: "12px 22px",
        borderRadius: "10px",
        backgroundColor: EMAIL_COLORS.primary,
        color: EMAIL_COLORS.primaryText,
        fontSize: "14px",
        fontWeight: 600,
        textDecoration: "none",
      }}
    >
      {children}
    </Button>
  )
}
