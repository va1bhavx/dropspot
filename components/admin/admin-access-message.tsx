import FullPageMessage from "@/components/shared/full-page-message"
import { buttonVariants } from "@/components/ui/button"
import Link from "next/link"

interface AdminAccessMessageProps {
  /** Leave out for someone who isn't logged in */
  email?: string
}

export default function AdminAccessMessage({ email }: AdminAccessMessageProps) {
  if (!email) {
    return (
      <FullPageMessage
        title="Log in to use the admin"
        description="The admin area is for the DropSpot team. Log in with the email you were invited with."
      >
        <Link
          href="/login"
          className={buttonVariants({ className: "h-10 px-4 text-sm" })}
        >
          Log in
        </Link>
      </FullPageMessage>
    )
  }

  return (
    <FullPageMessage
      title="You don't have access"
      description={`You're logged in as ${email}. If you should have access, ask a super admin to invite this email.`}
    >
      <Link
        href="/explore"
        className={buttonVariants({
          variant: "outline",
          className: "h-10 px-4 text-sm",
        })}
      >
        Back to DropSpot
      </Link>
    </FullPageMessage>
  )
}
